import express from 'express';
import mustacheExpress from 'mustache-express';
import bodyParser from 'body-parser';
import router from './router.js';
import { defaultModel } from './defaultModel.js';
import { initializeDemoData } from './seed.js';
import { UPLOADS_FOLDER } from './uploads.js';
import { coverSizeMessage } from '../public/js/rules.js';

const app = express();

app.use(express.static('./public'));
app.use('/bootstrap', express.static('./node_modules/bootstrap/dist'));
app.use('/uploads', express.static(UPLOADS_FOLDER));

app.set('view engine', 'html');
app.engine('html', mustacheExpress());
app.set('views', './views');

app.use(bodyParser.urlencoded({ extended: true }));
app.use(defaultModel);
app.use('/', router);

// Express passes errors from Multer and async routes to this last function.
app.use(function (error, req, res, next) {
    if (res.headersSent) {
        return next(error);
    }
    console.log(error.message);
    if (error.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).send(coverSizeMessage);
    }
    if (error.code === 'LIMIT_FIELD_COUNT') {
        return res.status(400).send('El formulario envía más campos de los previstos.');
    }
    if (error.status === 413) {
        return res.status(413).send('Los datos enviados superan el tamaño permitido.');
    }
    if (error.status === 400 || error.name === 'MulterError') {
        return res.status(400).send('Comprueba los campos y envía una sola portada.');
    }
    res.status(500).send('No se pudo completar la operación. Comprueba los datos e inténtalo de nuevo.');
});

await initializeDemoData();
app.listen(3000, () => console.log('Web ready at http://localhost:3000/'));
