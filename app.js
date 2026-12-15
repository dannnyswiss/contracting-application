const path = require('node:path');
const express = require('express');

const app = express();

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(path.join(__dirname, 'src', 'views')));
// Only Bootstrap's built files are served from node_modules.
app.use('/vendor/bootstrap', express.static(path.join(__dirname, 'node_modules', 'bootstrap', 'dist')));

if (require.main === module) {
    const port = process.env.PORT || 5000;
    app.listen(port, () => console.log(`running server on port ${port}`));
}

module.exports = app;
