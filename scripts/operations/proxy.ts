import path from 'node:path';

import type {
  ClassDeclaration,
  MethodDeclaration,
  ParameterDeclaration,
  SourceFile,
} from 'ts-morph';
import { Project, SyntaxKind } from 'ts-morph';

// ============================================================
// Types
// ============================================================

type HttpMethod = 'get' | 'post' | 'put' | 'patch' | 'delete';

type ParameterKind = 'query' | 'param' | 'body';

interface ApiParameter {
  name: string;
  type: string;
  kind: ParameterKind;
  key?: string;
}

interface ApiMethod {
  name: string;
  httpMethod: HttpMethod;
  path: string;
  parameters: ApiParameter[];
  returnType: string;
}

interface ApiController {
  name: string;
  path: string;
  methods: ApiMethod[];
  sourceFile: SourceFile;
}

// ============================================================
// Configuration
// ============================================================

const CONFIG = {
  tsconfig: 'tsconfig.json',
  controllerPattern: 'src/**/*.controller.ts',
  apiPrefix: '/api',
  outputSuffix: '.api.ts',
};

const HTTP_DECORATORS: Record<string, HttpMethod> = {
  Get: 'get',
  Post: 'post',
  Put: 'put',
  Patch: 'patch',
  Delete: 'delete',
};

const PARAMETER_DECORATORS: Record<string, ParameterKind> = {
  Query: 'query',
  Param: 'param',
  Body: 'body',
};

// ============================================================
// Helpers
// ============================================================

function getDecoratorStringArgument(
  decorator: ReturnType<ClassDeclaration['getDecorator']>,
): string | undefined {
  if (!decorator) return undefined;

  const argument = decorator.getArguments()[0];

  if (!argument) return '';

  if (
    argument.isKind(SyntaxKind.StringLiteral) ||
    argument.isKind(SyntaxKind.NoSubstitutionTemplateLiteral)
  ) {
    return argument.getLiteralText();
  }

  return undefined;
}

function getControllerPath(controller: ClassDeclaration): string {
  const decorator = controller.getDecorator('Controller');

  if (!decorator) {
    throw new Error('Missing @Controller()');
  }

  return getDecoratorStringArgument(decorator) ?? '';
}

function getRoutePath(
  method: MethodDeclaration,
  decoratorName: string,
): string {
  const decorator = method.getDecorator(decoratorName);

  if (!decorator) return '';

  const path = getDecoratorStringArgument(decorator);

  if (path === undefined) {
    throw new Error(`${method.getName()}: route path must be a string literal`);
  }

  return path;
}

function getParameter(
  parameter: ParameterDeclaration,
): ApiParameter | undefined {
  const decorators = parameter.getDecorators();

  const decorator = decorators.find((d) =>
    Object.hasOwn(PARAMETER_DECORATORS, d.getName()),
  );

  if (!decorator) return undefined;

  const kind = PARAMETER_DECORATORS[decorator.getName()];

  const typeNode = parameter.getTypeNode();

  if (!typeNode) {
    throw new Error(
      `${parameter.getName()}: explicit parameter type is required`,
    );
  }

  const type = typeNode.getText();

  let key: string | undefined;

  if (kind === 'query') {
    // Query only accepts no argument or an options object.
    // @Query('name') is intentionally unsupported.
    const argument = decorator.getArguments()[0];

    if (argument && !argument.isKind(SyntaxKind.ObjectLiteralExpression)) {
      throw new Error(
        `${parameter.getName()}: @Query() must use a DTO, not a single property`,
      );
    }

    // A DTO must be a named type reference.
    if (!typeNode.isKind(SyntaxKind.TypeReference)) {
      throw new Error(
        `${parameter.getName()}: @Query() must declare a DTO type`,
      );
    }
  }

  if (kind === 'param') {
    key = getDecoratorStringArgument(decorator);

    if (!key) {
      throw new Error(
        `${parameter.getName()}: @Param() requires a parameter name`,
      );
    }
  }

  return {
    name: parameter.getName(),
    type,
    kind,
    key,
  };
}

// ============================================================
// Parse Controller
// ============================================================

function parseMethod(method: MethodDeclaration): ApiMethod | undefined {
  const decorator = method
    .getDecorators()
    .find((d) => Object.hasOwn(HTTP_DECORATORS, d.getName()));

  if (!decorator) return undefined;

  const httpMethod = HTTP_DECORATORS[decorator.getName()];

  const parameters = method
    .getParameters()
    .map(getParameter)
    .filter((p): p is ApiParameter => p !== undefined);

  const queries = parameters.filter((p) => p.kind === 'query');
  const bodies = parameters.filter((p) => p.kind === 'body');

  if (queries.length > 1) {
    throw new Error(`${method.getName()}: only one @Query() is allowed`);
  }

  if (bodies.length > 1) {
    throw new Error(`${method.getName()}: only one @Body() is allowed`);
  }

  if (bodies.length > 0 && ['get', 'delete'].includes(httpMethod)) {
    throw new Error(
      `${method.getName()}: @Body() is not supported for ${httpMethod.toUpperCase()}`,
    );
  }

  const returnTypeNode = method.getReturnTypeNode();

  if (!returnTypeNode) {
    throw new Error(`${method.getName()}: explicit return type is required`);
  }

  const returnType = returnTypeNode.getText();

  if (!/^Promise\s*<[\s\S]+>$/.test(returnType)) {
    throw new Error(`${method.getName()}: return type must be Promise<T>`);
  }

  return {
    name: method.getName(),
    httpMethod,
    path: getRoutePath(method, decorator.getName()),
    parameters,
    returnType,
  };
}

function parseController(
  controller: ClassDeclaration,
  sourceFile: SourceFile,
): ApiController | undefined {
  if (!controller.getDecorator('Controller')) {
    return undefined;
  }

  return {
    name: controller.getNameOrThrow(),
    path: getControllerPath(controller),
    methods: controller
      .getMethods()
      .map(parseMethod)
      .filter((m): m is ApiMethod => m !== undefined),
    sourceFile,
  };
}

// ============================================================
// Import Resolution
// ============================================================

function collectUsedTypes(api: ApiController): Set<string> {
  const used = new Set<string>();

  const addIdentifiers = (type: string) => {
    for (const match of type.matchAll(/[A-Za-z_$][\w$]*/g)) {
      used.add(match[0]);
    }
  };

  for (const method of api.methods) {
    for (const parameter of method.parameters) {
      addIdentifiers(parameter.type);
    }

    const result = method.returnType.match(/^Promise\s*<([\s\S]+)>$/)?.[1];

    if (result) addIdentifiers(result);
  }

  return used;
}

function generateImports(api: ApiController): string {
  const used = collectUsedTypes(api);

  const groups = new Map<string, Set<string>>();

  for (const declaration of api.sourceFile.getImportDeclarations()) {
    const module = declaration.getModuleSpecifierValue();

    for (const item of declaration.getNamedImports()) {
      const localName = item.getAliasNode()?.getText() ?? item.getName();

      if (!used.has(localName)) continue;

      if (!groups.has(module)) {
        groups.set(module, new Set());
      }

      const importedName = item.getAliasNode()
        ? `${item.getName()} as ${localName}`
        : item.getName();

      groups.get(module)!.add(importedName);
    }
  }

  return [...groups.entries()]
    .map(
      ([module, names]) =>
        `import type { ${[...names].join(', ')} } from '${module}';`,
    )
    .join('\n');
}

// ============================================================
// URL Generation
// ============================================================

function normalizePath(...parts: string[]): string {
  return parts
    .filter(Boolean)
    .join('/')
    .replace(/\/+/g, '/')
    .replace(/^\/|\/$/g, '');
}

function generateUrl(api: ApiController, method: ApiMethod): string {
  const basePath = normalizePath(CONFIG.apiPrefix, api.path, method.path);

  let template = `/${basePath}`;

  const params = method.parameters.filter((p) => p.kind === 'param');

  for (const parameter of params) {
    const token = `:${parameter.key}`;

    if (!template.includes(token)) {
      throw new Error(`${method.name}: route does not contain ${token}`);
    }

    template = template.replaceAll(
      token,
      `\${encodeURIComponent(String(${parameter.name}))}`,
    );
  }

  return template.includes('${') ? `\`${template}\`` : `'${template}'`;
}

// ============================================================
// Generate Method
// ============================================================

function generateMethod(api: ApiController, method: ApiMethod): string {
  const parameters = method.parameters;

  const signature = parameters.map((p) => `${p.name}: ${p.type}`).join(', ');

  const url = generateUrl(api, method);

  const query = parameters.find((p) => p.kind === 'query');
  const body = parameters.find((p) => p.kind === 'body');

  const resultType = method.returnType.match(/^Promise\s*<([\s\S]+)>$/)![1];

  const options = query ? `{ params: ${query.name} }` : undefined;

  let request: string;

  switch (method.httpMethod) {
    case 'get':
      request = `this.http.get<${resultType}>(${url}${
        options ? `, ${options}` : ''
      })`;
      break;

    case 'delete':
      request = `this.http.delete<${resultType}>(${url}${
        options ? `, ${options}` : ''
      })`;
      break;

    case 'post':
    case 'put':
    case 'patch': {
      const args = [url, body?.name ?? 'null', options].filter(Boolean);

      request = `this.http.${method.httpMethod}<${resultType}>(${args.join(', ')})`;
      break;
    }
  }

  return `  ${method.name}(${signature}) {
    return firstValueFrom(
      ${request},
    );
  }`;
}

// ============================================================
// Generate API
// ============================================================

function generateApi(api: ApiController): string {
  const className = api.name.replace(/Controller$/, 'Api');

  const imports = generateImports(api);

  const methods = api.methods
    .map((method) => generateMethod(api, method))
    .join('\n\n');

  return `// AUTO GENERATED FILE. DO NOT EDIT.

import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { firstValueFrom } from 'rxjs';
${imports ? `\n${imports}` : ''}

@Service()
export class ${className} {
  readonly http = inject(HttpClient);

${methods}
}
`;
}

// ============================================================
// Main
// ============================================================

async function main() {
  const project = new Project({
    tsConfigFilePath: CONFIG.tsconfig,
  });

  const files = project.getSourceFiles(CONFIG.controllerPattern);

  let count = 0;

  for (const sourceFile of files) {
    for (const controller of sourceFile.getClasses()) {
      const api = parseController(controller, sourceFile);

      if (!api) continue;

      const outputPath = sourceFile
        .getFilePath()
        .replace(/\.controller\.ts$/, CONFIG.outputSuffix);

      if (outputPath === sourceFile.getFilePath()) {
        continue;
      }

      const content = generateApi(api);

      const existing = project.getSourceFile(outputPath);

      if (existing) {
        existing.replaceWithText(content);
      } else {
        project.createSourceFile(outputPath, content, { overwrite: true });
      }

      console.log(`Generated: ${path.relative(process.cwd(), outputPath)}`);

      count++;
    }
  }

  await project.save();

  console.log(`\nGenerated ${count} API file(s).`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
