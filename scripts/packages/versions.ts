import packages from '../../package.json' with { type: 'json' };

export const versions = {
  ...packages.dependencies,
  ...packages.devDependencies,
};
