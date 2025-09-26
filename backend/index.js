const app = require('./test-app');
const PORT = process.env.PORT || 5000;
app.listen(PORT, ()=> console.log(`Server listening ${PORT}`));
