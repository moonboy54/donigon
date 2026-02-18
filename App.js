import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import './App.css';

const useForm = (initialValue = '') => {
  const [value, setValue] = useState(initialValue);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setValue(e.target.value);
    if (error) setError('');
  };

  const validate = () => {
    if (!value.trim()) {
      setError('Поле не может быть пустым');
      return false;
    }
    if (value.length < 3) {
      setError('Минимум 3 символа');
      return false;
    }
    return true;
  };

  return { value, error, handleChange, validate, setValue };
};

function App() {
  const [count, setCount] = useState(0);
  const [todos, setTodos] = useState([]);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const inputRef = useRef(null);
  const previousCountRef = useRef(0);

  useEffect(() => {
    document.title = `Счетчик: ${count}`;
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, [count]);

  useEffect(() => {
    const savedTodos = localStorage.getItem('todos');
    if (savedTodos) {
      setTodos(JSON.parse(savedTodos));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('todos', JSON.stringify(todos));
  }, [todos]);

  useEffect(() => {
    previousCountRef.current = count;
  }, [count]);

  const expensiveCalculation = useMemo(() => {
    let result = 0;
    for (let i = 0; i < 50000; i++) {
      result += i;
    }
    return result * count;
  }, [count]);

  const addTodo = useCallback((text) => {
    const newTodo = {
      id: Date.now(),
      text,
      completed: false,
      createdAt: new Date().toLocaleTimeString()
    };
    setTodos(prev => [...prev, newTodo]);
  }, []);

  const toggleTodo = useCallback((id) => {
    setTodos(prev => prev.map(todo =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  }, []);

  const deleteTodo = useCallback((id) => {
    setTodos(prev => prev.filter(todo => todo.id !== id));
  }, []);

  const nameForm = useForm('');
  const emailForm = useForm('');

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const isNameValid = nameForm.validate();
    const isEmailValid = emailForm.validate();
    
    if (isNameValid && isEmailValid) {
      alert(`Форма отправлена!\nИмя: ${nameForm.value}\nEmail: ${emailForm.value}`);
      nameForm.setValue('');
      emailForm.setValue('');
    }
  };

  return (
    <div className="app">
      <header className="header">
        <h1>React Hooks Tutorial</h1>
      </header>

      <div className="container">
        <section className="section">
          <h2>1. useState & useEffect</h2>
          <div className="card">
            <div className="counter-display">
              <div>Текущее: <strong>{count}</strong></div>
              <div>Предыдущее: <strong>{previousCountRef.current}</strong></div>
              <div>Вычисление: <strong>{expensiveCalculation}</strong></div>
            </div>
            <div className="buttons">
              <button onClick={() => setCount(c => c + 1)}>+1</button>
              <button onClick={() => setCount(c => c - 1)}>-1</button>
              <button onClick={() => setCount(0)}>Сбросить</button>
            </div>
          </div>
        </section>

        <section className="section">
          <h2>2. Кастомный хук useForm</h2>
          <div className="card">
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Имя:</label>
                <input
                  ref={inputRef}
                  type="text"
                  value={nameForm.value}
                  onChange={nameForm.handleChange}
                  placeholder="Введите имя"
                />
                {nameForm.error && <div className="error">{nameForm.error}</div>}
              </div>
              
              <div className="form-group">
                <label>Email:</label>
                <input
                  type="email"
                  value={emailForm.value}
                  onChange={emailForm.handleChange}
                  placeholder="Введите email"
                />
                {emailForm.error && <div className="error">{emailForm.error}</div>}
              </div>
              
              <button type="submit">Отправить</button>
            </form>
          </div>
        </section>

        <section className="section">
          <h2>3. Todo List (useCallback)</h2>
          <TodoManager 
            todos={todos}
            addTodo={addTodo}
            toggleTodo={toggleTodo}
            deleteTodo={deleteTodo}
          />
        </section>
      </div>
    </div>
  );
}

function TodoManager({ todos, addTodo, toggleTodo, deleteTodo }) {
  const [newTodo, setNewTodo] = useState('');

  const handleAddTodo = () => {
    if (newTodo.trim()) {
      addTodo(newTodo);
      setNewTodo('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleAddTodo();
    }
  };

  const completedTodos = todos.filter(t => t.completed).length;
  const totalTodos = todos.length;

  return (
    <div className="card">
      <div className="todo-input">
        <input
          type="text"
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Введите задачу..."
        />
        <button onClick={handleAddTodo}>Добавить</button>
      </div>
      
      <div className="todo-stats">
        <div>Всего: {totalTodos}</div>
        <div>Выполнено: {completedTodos}</div>
        <div>Осталось: {totalTodos - completedTodos}</div>
      </div>
      
      <div className="todo-list">
        {todos.length === 0 ? (
          <p className="empty">Нет задач</p>
        ) : (
          todos.map(todo => (
            <div key={todo.id} className={`todo-item ${todo.completed ? 'completed' : ''}`}>
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={() => toggleTodo(todo.id)}
              />
              <span className="todo-text">{todo.text}</span>
              <span className="todo-time">{todo.createdAt}</span>
              <button 
                className="delete-btn"
                onClick={() => deleteTodo(todo.id)}
              >
                ✕
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default App;