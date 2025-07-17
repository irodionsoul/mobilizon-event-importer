# Mobilizon Event Importer (WIP)

This tool allows to crawl and import events from 3rd-party platforms and post them on Mobilizon or call webhooks. 

Users can set up synchronisations between groups from sources and destinations so that new events are periodically checked and automatically published.

Supported sources:

- Facebook (using the API)
- Meetup
- Eventbrite
- Any platform providing Schema.org JSON-LD metadata
- ICS feeds

Supported destinations:

- Mobilizon
- Webhook

## Technologies

This tool is built using the NodeJS Express framework, the Sequelize ORM and Pug template engine.

Various libraries are used to retrieve events from their sources. You can consult the sources to retrieve the complete list.

## Build Local

### Installation

* asdf install nodejs 20.18.0
* asdf set nodejs 20.18.0
* npm install
* npm audit fix
* npm install sqlite3
* npm install dotenv --save

Note: does not build with latest version of nodejs

### Building

npm run build
npm run dev

### Running Locally

* npm exec -- tailwindcss -i src/input.css -c tailwind.config.js -o dist/output.css
* cp -r public/* dist/
* npm exec -- sequelize db:migrate
* node dist/src/index.js

Note: Running locally means significant functionality is not available

## Debug

node --trace-uncaught dist/src/index.js


## Licence

This software is licensed under AGPL 3.0. In particular, you are free to install and adapt the software for your own use.