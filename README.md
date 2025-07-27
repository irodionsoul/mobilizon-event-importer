# Mobilizon Event Importer (WIP)

This tool allows to crawl and import events from 3rd-party platforms and post them on Mobilizon or call webhooks. 

Users can set up synchronisations between groups from sources and destinations so that new events are periodically checked and automatically published.

Supported _Sources_:

- Facebook (using the API)
- Meetup
- Eventbrite
- Any platform providing Schema.org JSON-LD metadata
- ICS feeds

Supported *Destinations*:

- Mobilizon
- Webhook

## Architecture of the tool

This tool is built using the Node.js Express framework, the Sequelize ORM and the Pug template engine. Various further libraries are used to retrieve events from their sources. You can consult the sources (package.json) to retrieve the complete list.

## Building and running a local development version

First install all required dependencies.

### First install Node.js and friends

Note: the importer does not build with the latest version of Node.js so we are going with version 20.18.0

#### Using asdf
One sequence (if you use asdf) would look like:

* asdf install node.js 20.18.0
* asdf set nodejs 20.18.0
* issue asdf list in the code directory to verify the correct .tool-versions

#### Using nvm

* curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
* export NVM_DIR="$HOME/.nvm"
* source ~/.bashrc
* nvm install 20.18.0

### Install js dependencies

Once we have node.js we can install the remaining js dependencies

* npm install
* npm audit fix
* npm install sqlite3 
* npm install dotenv

### Create Configuration Files

#### Create a .env file

Copy the .env.template into .env and fill in your choices, e.g.,

        NODE_ENV=development
        FB_ENABLED=
        FB_APP_ID=
        FB_APP_SECRET=
        FB_CONFIG_ID=
        FB_PAGE_ID=
        ENCRYPTION_KEY=
        SECRET=

#### Create an express.js config.json file

The development section might look like:

        "development": {
                "username": "root",
                "password": null,
                "database": "import_mbz_dev",
                "storage": "db/import_mbz_dev.db",
                "dialect": "sqlite"
        }

### Build and create a dist folder

* npm run build (this runs the TypeScript compiler)
* npm exec -- tailwindcss -i src/input.css -c tailwind.config.js -o dist/output.css
* npm run dev   (run a development server)

Issuing npm run dev creates a dist folder

cp -r src/views dist/src 
cp -r public/* dist/ 
cp -r src/locales dist/src

### Make db migrations

* npm exec -- sequelize db:migrate --env=development

The environment variable is important. It picks which database we use (config/config.json)

### Run Locally

* node dist/src/index.js
* nodemon --ignore 'src/*' --ignore 'sessions'
* node --trace-uncaught dist/src/index.js

This should fire up a server you can inspect with a browser at localhost:3000

Note: Running locally means significant functionality is not available because the server is not accessible from the outside.

