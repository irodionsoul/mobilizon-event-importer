#!/bin/sh -eu

npm exec -- sequelize db:migrate
node /app/dist/src/index.js
