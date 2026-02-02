const App = require('./app');
const fs = require('fs').promises;
const path = require('path');

const app = new App();

// Middleware для логирования
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// Middleware для обработки CORS (если нужно)
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  next();
});

// Функция для чтения JSON файла
async function readJsonFile(filename) {
  try {
    const filePath = path.join(__dirname, '..', 'data', filename);
    const data = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
}

// Функция для записи в JSON файл
async function writeJsonFile(filename, data) {
  try {
    const filePath = path.join(__dirname, '..', 'data', filename);
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (error) {
    console.error('Error writing file:', error);
    return false;
  }
}

// Рандомайзер для генерации данных
function generateRandomPattern() {
  const categories = ['Creational', 'Structural', 'Behavioral'];
  const languages = ['JavaScript', 'TypeScript', 'Python', 'Java', 'C#', 'Go', 'Rust'];
  const examples = [
    'Database connection',
    'Event handling',
    'Caching system',
    'Logging system',
    'Configuration management',
    'Plugin architecture',
    'State management'
  ];

  const randomLanguages = [];
  const languagesCount = Math.floor(Math.random() * 3) + 2;
  for (let i = 0; i < languagesCount; i++) {
    const lang = languages[Math.floor(Math.random() * languages.length)];
    if (!randomLanguages.includes(lang)) {
      randomLanguages.push(lang);
    }
  }

  const randomExamples = [];
  const examplesCount = Math.floor(Math.random() * 3) + 1;
  for (let i = 0; i < examplesCount; i++) {
    const example = examples[Math.floor(Math.random() * examples.length)];
    if (!randomExamples.includes(example)) {
      randomExamples.push(example);
    }
  }

  return {
    id: Date.now().toString(),
    name: `Pattern ${Math.floor(Math.random() * 1000)}`,
    category: categories[Math.floor(Math.random() * categories.length)],
    complexity: Math.floor(Math.random() * 5) + 1,
    isPopular: Math.random() > 0.5,
    createdAt: new Date().toISOString(),
    languages: randomLanguages,
    examples: randomExamples
  };
}

function generateRandomAntipattern() {
  const problems = [
    'Too many dependencies',
    'Poor error handling',
    'Memory leaks',
    'Race conditions',
    'Deadlocks',
    'Security vulnerabilities',
    'Performance bottlenecks'
  ];

  const symptoms = [
    'High memory usage',
    'Slow response time',
    'Frequent crashes',
    'Difficult to test',
    'Hard to maintain',
    'Spaghetti code'
  ];

  const alternatives = [
    'Use design patterns',
    'Refactor code',
    'Add tests',
    'Use dependency injection',
    'Implement error handling',
    'Optimize algorithms'
  ];

  const randomSymptoms = [];
  const symptomsCount = Math.floor(Math.random() * 3) + 1;
  for (let i = 0; i < symptomsCount; i++) {
    const symptom = symptoms[Math.floor(Math.random() * symptoms.length)];
    if (!randomSymptoms.includes(symptom)) {
      randomSymptoms.push(symptom);
    }
  }

  const randomAlternatives = [];
  const alternativesCount = Math.floor(Math.random() * 3) + 1;
  for (let i = 0; i < alternativesCount; i++) {
    const alternative = alternatives[Math.floor(Math.random() * alternatives.length)];
    if (!randomAlternatives.includes(alternative)) {
      randomAlternatives.push(alternative);
    }
  }

  return {
    id: Date.now().toString(),
    name: `Antipattern ${Math.floor(Math.random() * 1000)}`,
    problem: problems[Math.floor(Math.random() * problems.length)],
    solution: 'Refactor and improve code structure',
    severity: Math.floor(Math.random() * 5) + 1,
    isCommon: Math.random() > 0.5,
    createdAt: new Date().toISOString(),
    symptoms: randomSymptoms,
    alternatives: randomAlternatives
  };
}

// ===== РОУТЫ ДЛЯ ПАТТЕРНОВ =====

// GET /patterns - все паттерны
app.get('/patterns', async (req, res) => {
  try {
    const patterns = await readJsonFile('patterns.json');
    res.json(patterns);
  } catch (error) {
    res.status(500).json({ error: 'Failed to read patterns' });
  }
});

// GET /patterns/:id - конкретный паттерн
app.get('/patterns/:id', async (req, res) => {
  try {
    const patterns = await readJsonFile('patterns.json');
    const pattern = patterns.find(p => p.id === req.params.id);
    
    if (pattern) {
      res.json(pattern);
    } else {
      res.status(404).json({ error: 'Pattern not found' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to read patterns' });
  }
});

// POST /patterns - создать паттерн
app.post('/patterns', async (req, res) => {
  try {
    const patterns = await readJsonFile('patterns.json');
    
    let newPattern;
    if (Object.keys(req.body).length > 0) {
      // Если есть body, используем его
      newPattern = {
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        ...req.body
      };
    } else {
      // Иначе генерируем рандомный
      newPattern = generateRandomPattern();
    }
    
    patterns.push(newPattern);
    await writeJsonFile('patterns.json', patterns);
    
    res.status(201).json(newPattern);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create pattern' });
  }
});

// PUT /patterns/:id - обновить паттерн полностью
app.put('/patterns/:id', async (req, res) => {
  try {
    const patterns = await readJsonFile('patterns.json');
    const index = patterns.findIndex(p => p.id === req.params.id);
    
    if (index === -1) {
      return res.status(404).json({ error: 'Pattern not found' });
    }
    
    let updatedPattern;
    if (Object.keys(req.body).length > 0) {
      updatedPattern = {
        ...patterns[index],
        ...req.body,
        id: req.params.id // Не позволяем менять ID
      };
    } else {
      // Генерируем рандомный для замены
      updatedPattern = generateRandomPattern();
      updatedPattern.id = req.params.id; // Сохраняем оригинальный ID
    }
    
    patterns[index] = updatedPattern;
    await writeJsonFile('patterns.json', patterns);
    
    res.json(updatedPattern);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update pattern' });
  }
});

// PATCH /patterns/:id - частично обновить паттерн
app.patch('/patterns/:id', async (req, res) => {
  try {
    const patterns = await readJsonFile('patterns.json');
    const index = patterns.findIndex(p => p.id === req.params.id);
    
    if (index === -1) {
      return res.status(404).json({ error: 'Pattern not found' });
    }
    
    if (Object.keys(req.body).length === 0) {
      // Если нет body, генерируем случайное поле для обновления
      const fields = ['name', 'category', 'complexity', 'isPopular', 'languages', 'examples'];
      const randomField = fields[Math.floor(Math.random() * fields.length)];
      const randomValue = randomField === 'complexity' 
        ? Math.floor(Math.random() * 5) + 1
        : randomField === 'isPopular'
        ? Math.random() > 0.5
        : `Updated ${randomField} ${Date.now()}`;
      
      req.body[randomField] = randomField === 'languages' ? ['JavaScript', 'TypeScript'] 
        : randomField === 'examples' ? ['Example 1', 'Example 2']
        : randomValue;
    }
    
    // Частичное обновление
    patterns[index] = {
      ...patterns[index],
      ...req.body
    };
    
    await writeJsonFile('patterns.json', patterns);
    
    res.json(patterns[index]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update pattern' });
  }
});

// DELETE /patterns/:id - удалить паттерн
app.delete('/patterns/:id', async (req, res) => {
  try {
    const patterns = await readJsonFile('patterns.json');
    const index = patterns.findIndex(p => p.id === req.params.id);
    
    if (index === -1) {
      return res.status(404).json({ error: 'Pattern not found' });
    }
    
    const deletedPattern = patterns.splice(index, 1)[0];
    await writeJsonFile('patterns.json', patterns);
    
    res.json({ message: 'Pattern deleted', pattern: deletedPattern });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete pattern' });
  }
});

// ===== РОУТЫ ДЛЯ АНТИПАТТЕРНОВ =====

// GET /antipatterns - все антипаттерны
app.get('/antipatterns', async (req, res) => {
  try {
    const antipatterns = await readJsonFile('antipatterns.json');
    res.json(antipatterns);
  } catch (error) {
    res.status(500).json({ error: 'Failed to read antipatterns' });
  }
});

// GET /antipatterns/:id - конкретный антипаттерн
app.get('/antipatterns/:id', async (req, res) => {
  try {
    const antipatterns = await readJsonFile('antipatterns.json');
    const antipattern = antipatterns.find(a => a.id === req.params.id);
    
    if (antipattern) {
      res.json(antipattern);
    } else {
      res.status(404).json({ error: 'Antipattern not found' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to read antipatterns' });
  }
});

// POST /antipatterns - создать антипаттерн
app.post('/antipatterns', async (req, res) => {
  try {
    const antipatterns = await readJsonFile('antipatterns.json');
    
    let newAntipattern;
    if (Object.keys(req.body).length > 0) {
      newAntipattern = {
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        ...req.body
      };
    } else {
      newAntipattern = generateRandomAntipattern();
    }
    
    antipatterns.push(newAntipattern);
    await writeJsonFile('antipatterns.json', antipatterns);
    
    res.status(201).json(newAntipattern);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create antipattern' });
  }
});

// PUT /antipatterns/:id - обновить антипаттерн полностью
app.put('/antipatterns/:id', async (req, res) => {
  try {
    const antipatterns = await readJsonFile('antipatterns.json');
    const index = antipatterns.findIndex(a => a.id === req.params.id);
    
    if (index === -1) {
      return res.status(404).json({ error: 'Antipattern not found' });
    }
    
    let updatedAntipattern;
    if (Object.keys(req.body).length > 0) {
      updatedAntipattern = {
        ...antipatterns[index],
        ...req.body,
        id: req.params.id
      };
    } else {
      updatedAntipattern = generateRandomAntipattern();
      updatedAntipattern.id = req.params.id;
    }
    
    antipatterns[index] = updatedAntipattern;
    await writeJsonFile('antipatterns.json', antipatterns);
    
    res.json(updatedAntipattern);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update antipattern' });
  }
});

// PATCH /antipatterns/:id - частично обновить антипаттерн
app.patch('/antipatterns/:id', async (req, res) => {
  try {
    const antipatterns = await readJsonFile('antipatterns.json');
    const index = antipatterns.findIndex(a => a.id === req.params.id);
    
    if (index === -1) {
      return res.status(404).json({ error: 'Antipattern not found' });
    }
    
    if (Object.keys(req.body).length === 0) {
      const fields = ['name', 'problem', 'solution', 'severity', 'isCommon', 'symptoms', 'alternatives'];
      const randomField = fields[Math.floor(Math.random() * fields.length)];
      const randomValue = randomField === 'severity' 
        ? Math.floor(Math.random() * 5) + 1
        : randomField === 'isCommon'
        ? Math.random() > 0.5
        : `Updated ${randomField} ${Date.now()}`;
      
      req.body[randomField] = randomField === 'symptoms' ? ['Symptom 1', 'Symptom 2']
        : randomField === 'alternatives' ? ['Alternative 1', 'Alternative 2']
        : randomValue;
    }
    
    antipatterns[index] = {
      ...antipatterns[index],
      ...req.body
    };
    
    await writeJsonFile('antipatterns.json', antipatterns);
    
    res.json(antipatterns[index]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update antipattern' });
  }
});

// DELETE /antipatterns/:id - удалить антипаттерн
app.delete('/antipatterns/:id', async (req, res) => {
  try {
    const antipatterns = await readJsonFile('antipatterns.json');
    const index = antipatterns.findIndex(a => a.id === req.params.id);
    
    if (index === -1) {
      return res.status(404).json({ error: 'Antipattern not found' });
    }
    
    const deletedAntipattern = antipatterns.splice(index, 1)[0];
    await writeJsonFile('antipatterns.json', antipatterns);
    
    res.json({ message: 'Antipattern deleted', antipattern: deletedAntipattern });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete antipattern' });
  }
});

// Роут для корня
app.get('/', (req, res) => {
  res.json({
    message: 'API для работы с паттернами и антипаттернами программирования',
    endpoints: {
      patterns: {
        GET: '/patterns - все паттерны',
        GET_ID: '/patterns/:id - конкретный паттерн',
        POST: '/patterns - создать паттерн',
        PUT: '/patterns/:id - обновить паттерн',
        PATCH: '/patterns/:id - частично обновить паттерн',
        DELETE: '/patterns/:id - удалить паттерн'
      },
      antipatterns: {
        GET: '/antipatterns - все антипаттерны',
        GET_ID: '/antipatterns/:id - конкретный антипаттерн',
        POST: '/antipatterns - создать антипаттерн',
        PUT: '/antipatterns/:id - обновить антипаттерн',
        PATCH: '/antipatterns/:id - частично обновить антипаттерн',
        DELETE: '/antipatterns/:id - удалить антипаттерн'
      }
    }
  });
});

// Запуск сервера
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server started on http://localhost:${PORT}`);
  console.log('Available endpoints:');
  console.log('  GET  /');
  console.log('  GET  /patterns');
  console.log('  GET  /patterns/:id');
  console.log('  POST /patterns');
  console.log('  PUT  /patterns/:id');
  console.log('  PATCH /patterns/:id');
  console.log('  DELETE /patterns/:id');
  console.log('  GET  /antipatterns');
  console.log('  GET  /antipatterns/:id');
  console.log('  POST /antipatterns');
  console.log('  PUT  /antipatterns/:id');
  console.log('  PATCH /antipatterns/:id');
  console.log('  DELETE /antipatterns/:id');
});