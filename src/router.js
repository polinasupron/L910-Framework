const Request = require('./request');
const Response = require('./response');

class Router {
  constructor() {
    this.routes = {
      GET: {},
      POST: {},
      PUT: {},
      PATCH: {},
      DELETE: {}
    };
    this.middlewares = [];
    this.prefix = '';
  }

  use(path, middleware) {
    if (typeof path === 'function') {
      this.middlewares.push({ path: '*', handler: path });
    } else {
      this.middlewares.push({ path, handler: middleware });
    }
  }

  addRoute(method, path, handler) {
    const fullPath = this.prefix + path;
    const paramNames = [];
    const regexPath = fullPath.replace(/:([^/]+)/g, (match, paramName) => {
      paramNames.push(paramName);
      return '([^/]+)';
    });
    
    this.routes[method][fullPath] = {
      handler,
      regex: new RegExp(`^${regexPath}$`),
      paramNames
    };
  }

  get(path, handler) {
    this.addRoute('GET', path, handler);
  }

  post(path, handler) {
    this.addRoute('POST', path, handler);
  }

  put(path, handler) {
    this.addRoute('PUT', path, handler);
  }

  patch(path, handler) {
    this.addRoute('PATCH', path, handler);
  }

  delete(path, handler) {
    this.addRoute('DELETE', path, handler);
  }

  async handleRequest(req, res) {
    const request = new Request(req);
    const response = new Response(res);
    
    try {
      // Parse body for POST, PUT, PATCH requests
      if (['POST', 'PUT', 'PATCH'].includes(request.method)) {
        await request.parseBody();
      }

      // Run global middlewares
      for (const middleware of this.middlewares) {
        if (middleware.path === '*' || request.pathname.startsWith(middleware.path)) {
          await new Promise((resolve, reject) => {
            const next = (err) => {
              if (err) reject(err);
              else resolve();
            };
            middleware.handler(request, response, next);
          });
        }
      }

      // Find matching route
      const methodRoutes = this.routes[request.method];
      let matchedRoute = null;
      let params = {};

      for (const [routePath, route] of Object.entries(methodRoutes)) {
        const match = request.pathname.match(route.regex);
        if (match) {
          matchedRoute = route;
          match.slice(1).forEach((value, index) => {
            params[route.paramNames[index]] = value;
          });
          break;
        }
      }

      if (matchedRoute) {
        request.setParams(params);
        await matchedRoute.handler(request, response);
      } else {
        response.status(404).json({ error: 'Route not found' });
      }
    } catch (error) {
      console.error('Error handling request:', error);
      response.status(500).json({ error: 'Internal server error' });
    }
  }
}

module.exports = Router;