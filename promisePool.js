function createPromisePool(initialConcurrency = 3, minConcurrency = 1, maxConcurrency = 10) {
  let concurrency = initialConcurrency;
  let running = 0;
  let queue = [];
  let taskTimes = [];
  let lastAdjustmentTime = Date.now();
  const adjustmentInterval = 1000;

  function adjustConcurrency() {
    const now = Date.now();
    if (now - lastAdjustmentTime < adjustmentInterval) {
      return;
    }

    const recentTasks = taskTimes.slice(-10);
    if (recentTasks.length === 0) return;

    const avgExecutionTime = recentTasks.reduce((a, b) => a + b, 0) / recentTasks.length;
    
    if (avgExecutionTime > 1000) {
      concurrency = Math.max(minConcurrency, concurrency - 1);
    } else if (avgExecutionTime < 100) {
      concurrency = Math.min(maxConcurrency, concurrency + 1);
    }

    lastAdjustmentTime = now;
    taskTimes = [];
  }

  async function processQueue() {
    if (running >= concurrency || queue.length === 0) {
      return;
    }

    const { task, resolve, reject } = queue.shift();
    running++;

    const startTime = Date.now();
    try {
      const result = await task();
      const executionTime = Date.now() - startTime;
      taskTimes.push(executionTime);
      resolve(result);
    } catch (error) {
      reject(error);
    } finally {
      running--;
      adjustConcurrency();
      processQueue();
    }
  }

  function addTask(task) {
    return new Promise((resolve, reject) => {
      queue.push({ task, resolve, reject });
      processQueue();
    });
  }

  return {
    addTask,
    getConcurrency: () => concurrency
  };
}

// Example usage
async function processBatchTasks() {
  const pool = createPromisePool(4, 2, 8);
  
  const tasks = [
    // Network request simulation
    async () => {
      await new Promise(resolve => setTimeout(resolve, 800));
      console.log('Network request completed');
      return { type: 'network', status: 'success' };
    },
    
    // File processing simulation
    async () => {
      await new Promise(resolve => setTimeout(resolve, 1500));
      console.log('File processed');
      return { type: 'file', status: 'processed' };
    },
    
    // Database operation simulation
    async () => {
      await new Promise(resolve => setTimeout(resolve, 300));
      console.log('Database operation completed');
      return { type: 'database', status: 'success' };
    },
    
    // Image processing simulation
    async () => {
      await new Promise(resolve => setTimeout(resolve, 2000));
      console.log('Image processed');
      return { type: 'image', status: 'processed' };
    },
    
    // API call simulation
    async () => {
      await new Promise(resolve => setTimeout(resolve, 600));
      console.log('API call completed');
      return { type: 'api', status: 'success' };
    }
  ];

  console.log('Starting batch processing...');
  console.log('Initial concurrency:', pool.getConcurrency());

  try {
    const results = await Promise.all(tasks.map(task => pool.addTask(task)));
    
    console.log('\nAll tasks completed successfully!');
    console.log('Final concurrency:', pool.getConcurrency());
    console.log('Results:', results);
    
    return results;
  } catch (error) {
    console.error('Error processing tasks:', error);
    throw error;
  }
}

// Run the example
processBatchTasks().catch(console.error); 