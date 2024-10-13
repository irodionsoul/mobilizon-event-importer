#!/bin/sh -eu

npm exec -- sequelize db:migrate
node dist/src/index.js
