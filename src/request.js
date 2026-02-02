const { URL } = require('url');
const querystring = require('querystring');

class Request {
  constructor(req) {
    this.req = req;
    this.url = req.url;
    this.method = req.method;
    this.params = {};
    this.query = {};
    this.body = {};
    
    this.parseUrl();
  }

  parseUrl() {
    try {
      const url = new URL(this.url, `http://${this.req.headers.host}`);
      this.query = Object.fromEntries(url.searchParams);
      this.pathname = url.pathname;
    } catch (error) {
      this.pathname = this.url;
    }
  }

  setParams(params) {
    this.params = params;
  }

  async parseBody() {
    return new Promise((resolve, reject) => {
      if (this.method !== 'POST' && this.method !== 'PUT' && this.method !== 'PATCH') {
        resolve({});
        return;
      }

      let body = '';
      this.req.on('data', chunk => {
        body += chunk.toString();
      });

      this.req.on('end', () => {
        try {
          if (this.req.headers['content-type'] === 'application/json') {
            this.body = JSON.parse(body || '{}');
          } else {
            this.body = querystring.parse(body);
          }
          resolve(this.body);
        } catch (error) {
          reject(new Error('Invalid JSON body'));
        }
      });

      this.req.on('error', reject);
    });
  }
}

module.exports = Request;