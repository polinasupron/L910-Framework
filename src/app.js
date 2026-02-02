const Router = require('./router');

class App {
  constructor() {
    this.router = new Router();
    this.server = null;
  }

  use(path, middleware) {
    this.router.use(path, middleware);
  }

  get(path, handler) {
    this.router.get(path, handler);
  }

  post(path, handler) {
    this.router.post(path, handler);
  }

  put(path, handler) {
    this.router.put(path, handler);
  }

  patch(path, handler) {
    this.router.patch(path, handler);
  }

  delete(path, handler) {
    this.router.delete(path, handler);
  }

  listen(port, callback) {
    const http = require('http');
    
    this.server = http.createServer((req, res) => {
      this.router.handleRequest(req, res);
    });

    this.server.listen(port, () => {
      if (callback) callback();
      console.log(`Server is running on port ${port}`);
    });

    return this.server;
  }
}

module.exports = App;