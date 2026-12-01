import path from 'node:path';

import type {
  ClassDeclaration,
  MethodDeclaration,
  SourceFile,
  TypeNode,
} from 'ts-morph';
import { Project, SyntaxKind } from 'ts-morph';

interface ApiParam {
  name: string;
  type: string;
}

// 路径参数，多了替换的对象
interface ApiPathParam extends ApiParam {
  key: string;
}

interface ApiMethod {
  type: string;
  name: string;
  path: string;
  params: ApiPathParam[];
  query?: ApiParam;
  body?: ApiParam;
  return: string;
}

interface ApiController {
  name: string;
  path: string;
  methods: ApiMethod[];
  types: Set<string>;
}

function getGenericTypes(node: TypeNode): string[] {
  // 数组：RoleDto[]
  if (node.isKind(SyntaxKind.ArrayType)) {
    return ['Array', ...getGenericTypes(node.getElementTypeNode())];
  }

  // 泛型：PagedResult<RoleDto>
  if (node.isKind(SyntaxKind.TypeReference)) {
    return [
      node.getTypeName().getText(),
      ...node.getTypeArguments().flatMap(getGenericTypes),
    ];
  }

  // 基础类型：string、void 等
  return [node.getText()];
}

/**
 * 获取decorator第一个参数
 */
function arg(decorator: ReturnType<ClassDeclaration['getDecorator']>): string {
  if (!decorator) return '';

  const arg = decorator.getArguments()[0];

  if (!arg) return '';

  if (
    arg.isKind(SyntaxKind.StringLiteral) ||
    arg.isKind(SyntaxKind.NoSubstitutionTemplateLiteral)
  ) {
    return arg.getLiteralText();
  }

  return '';
}

const validMethods = new Set(['patch', 'get', 'post', 'put', 'delete']);

function generate(source: SourceFile, controller?: ApiController) {
  if (!controller || !controller.methods.length) return;

  const sb: string[] = [];

  const groups = new Map<string, Set<string>>();

  for (const declaration of source.getImportDeclarations()) {
    const module = declaration.getModuleSpecifierValue();
    for (const item of declaration.getNamedImports()) {
      const localName = item.getAliasNode()?.getText() ?? item.getName();
      if (!controller.types.has(localName)) continue;
      if (!groups.has(module)) {
        groups.set(module, new Set());
      }
      const importedName = item.getAliasNode()
        ? `${item.getName()} as ${localName}`
        : item.getName();
      groups.get(module)!.add(importedName);
    }
  }
  sb.push(`// AUTO GENERATED FILE. DO NOT EDIT.
  
import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { firstValueFrom } from 'rxjs';`);

  for (const [module, names] of groups.entries()) {
    sb.push(`import type { ${[...names].join(', ')} } from '${module}';`);
  }

  sb.push(`
@Service()
export class ${controller.name.replace('Controller', 'Proxy')} {
  readonly http = inject(HttpClient);
`);

  for (const method of controller.methods) {
    const url = method.params.reduce(
      (acc, c) => acc.replaceAll(`:${c.key}`, `\${${c.name}}`),
      ['/api', controller.path, method.path].filter(Boolean).join('/'),
    );
    const msb: string[] = [];
    msb.push(`  ${method.name}(`);

    const psb: string[] = method.params.map((p) => `${p.name}: ${p.type}`);
    if (method.query) psb.push(`${method.query.name}: ${method.query.type}`);

    if (method.body && method.type !== 'get' && method.type !== 'delete')
      psb.push(`${method.body.name}: ${method.body.type}`);

    msb.push(psb.join(', '));
    msb.push(`) {`);
    msb.push(`
    return firstValueFrom(
      this.http.${method.type}<${method.return}>(\`${url}\``);

    if (method.type !== 'get' && method.type !== 'delete')
      msb.push(`, ${method.body?.name ?? '{}'}`);

    if (method.query) msb.push(`, { params: ${method.query.name} }`);

    msb.push(`)
    );
  }\n`);

    sb.push(msb.join(''));
  }

  return `${sb.join('\n')}\n\}`;
}

function method(
  md: MethodDeclaration,
  types: Set<string>,
): ApiMethod | undefined {
  const decorator = md
    .getDecorators()
    .find((d) => validMethods.has(d.getName().toLocaleLowerCase()));

  if (!decorator) return;

  const returnTypeNode = md.getReturnTypeNode()!;

  let returnType = returnTypeNode?.getText();

  if (returnType?.startsWith('Promise<') && returnType.endsWith('>')) {
    returnType = returnType.substring(8, returnType.length - 1);
  }
  if (!returnType) return;

  addTypes(returnTypeNode);

  let body: ApiParam | undefined;
  let query: ApiParam | undefined;
  let params: ApiPathParam[] = [];

  for (const parameter of md.getParameters()) {
    const typeNode = parameter.getTypeNode()!;
    const type = parameter.getTypeNode()?.getText();
    const name = parameter.getName();
    if (!type || !name) continue;
    if (parameter.getDecorator('Query')) {
      query = { name, type };
      addTypes(typeNode);
    } else if (parameter.getDecorator('Body')) {
      body = { name, type };
      addTypes(typeNode);
    } else {
      const decorator = parameter.getDecorator('Param');
      if (!decorator) continue;
      params.push({
        name,
        type,
        key: arg(decorator),
      });
      addTypes(typeNode);
    }
  }

  return {
    return: returnType,
    params,
    query,
    body,
    path: arg(decorator),
    type: decorator.getName().toLocaleLowerCase(),
    name: md.getName(),
  };

  function addTypes(typeNode: TypeNode) {
    const typeArr = getGenericTypes(typeNode);
    typeArr.forEach((t) => types.add(t));
  }
}

function controller(cls: ClassDeclaration): ApiController | undefined {
  const decorator = cls.getDecorator('Controller');
  if (!decorator) return;
  const types: Set<string> = new Set<string>();
  return {
    types: types,
    methods: cls
      .getMethods()
      .map((m) => method(m, types))
      .filter((u) => !!u),
    name: cls.getName()!,
    path: arg(decorator),
  };
}

// ============================================================
// Main
// ============================================================

export async function generateProxy() {
  const project = new Project({
    tsConfigFilePath: 'tsconfig.json',
  });

  const files = project.getSourceFiles('src/**/*controller.ts');

  for (const sourceFile of files) {
    try {
      for (const cls of sourceFile.getClasses()) {
        const api = controller(cls);
        const content = generate(sourceFile, api);
        if (!content) continue;

        const outputPath = sourceFile
          .getFilePath()
          .replace('/api/', '/web/')
          .replace('controller.ts', 'proxy.ts');

        if (outputPath === sourceFile.getFilePath()) {
          continue;
        }

        const existing = project.getSourceFile(outputPath);

        if (existing) {
          existing.replaceWithText(content);
        } else {
          project.createSourceFile(outputPath, content, { overwrite: true });
        }

        console.log(`Generated: ${path.relative(process.cwd(), outputPath)}`);
      }
    } catch (error) {
      console.error(`api parse error: ${sourceFile.getFilePath()}`, error);
    }
  }

  await project.save();
}
