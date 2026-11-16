import packages from '../../package.json';

export const versions = {
  ...packages.dependencies,
  ...packages.devDependencies,
};
