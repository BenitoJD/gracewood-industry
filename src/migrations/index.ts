import * as migration_20261218_062410_initial from './20261218_062410_initial';

export const migrations = [
  {
    up: migration_20261218_062410_initial.up,
    down: migration_20261218_062410_initial.down,
    name: '20261218_062410_initial'
  },
];
