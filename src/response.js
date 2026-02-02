class Response {
  constructor(res) {
    this.res = res;
    this.statusCode = 200;
    this.headers = {
      'Content-Type': 'text/plain'
    };
  }

  status(code) {
    this.statusCode = code;
    return this;
  }

  setHeader(key, value) {
    this.headers[key] = value;
    return this;
  }

  send(data) {
    this.res.writeHead(this.statusCode, this.headers);
    this.res.end(data);
  }

  json(data) {
    this.setHeader('Content-Type', 'application/json');
    this.send(JSON.stringify(data));
  }

  end() {
    this.res.end();
  }
}

module.exports = Response;