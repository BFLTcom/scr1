import { useState, useEffect, useRef } from 'react';
import './App.css';
import initialTasks from './data/tasks.json';

function App() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('all');
  const [showPopup, setShowPopup] = useState(false);
  const [editingCell, setEditingCell] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 'Средний',
    status: 'Активная задача'
  });
  const [errors, setErrors] = useState({});
  const editInputRef = useRef(null);

  useEffect(() => {
    setTasks(initialTasks);
  }, []);

  useEffect(() => {
    if (editingCell && editInputRef.current) {
      editInputRef.current.focus();
    }
  }, [editingCell]);

  const filteredTasks = tasks.filter(task => {
    if (filter === 'completed') {
      return task.status === 'Задача выполнена' || task.status === 'Задача отменена';
    }
    if (filter === 'active') {
      return task.status === 'Активная задача';
    }
    return true;
  });

  const handleAddTask = () => {
    const newErrors = {};
    if (!newTask.title.trim()) newErrors.title = 'Название задачи обязательно';
    if (!newTask.description.trim()) newErrors.description = 'Описание задачи обязательно';
    if (!newTask.priority) newErrors.priority = 'Приоритет обязателен';
    if (!newTask.status) newErrors.status = 'Статус обязателен';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const task = {
      id: Date.now(),
      ...newTask,
      createdDate: new Date().toISOString().split('T')[0]
    };

    setTasks([...tasks, task]);
    setNewTask({
      title: '',
      description: '',
      priority: 'Средний',
      status: 'Активная задача'
    });
    setErrors({});
    setShowPopup(false);
  };

  const handleDeleteTask = (id) => {
    setTasks(tasks.filter(task => task.id !== id));
  };

  const handleCellClick = (taskId, field, value) => {
    setEditingCell({ taskId, field });
    setEditValue(value);
  };

  const handleEditBlur = () => {
    if (editingCell) {
      if (editValue.trim()) {
        setTasks(tasks.map(task => 
          task.id === editingCell.taskId 
            ? { ...task, [editingCell.field]: editValue }
            : task
        ));
      }
      setEditingCell(null);
      setEditValue('');
    }
  };

  const handleEditKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleEditBlur();
    } else if (e.key === 'Escape') {
      setEditingCell(null);
      setEditValue('');
    }
  };

  const handleStatusChange = (taskId, newStatus) => {
    setTasks(tasks.map(task => 
      task.id === taskId ? { ...task, status: newStatus } : task
    ));
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'Задача выполнена':
        return 'status-completed';
      case 'Задача отменена':
        return 'status-cancelled';
      case 'Активная задача':
        return 'status-active';
      default:
        return '';
    }
  };

  return (
    <div className="app">
      <header className="header">
        <h1>Todo List</h1>
        <button className="add-btn" onClick={() => setShowPopup(true)}>
          + Добавить задачу
        </button>
      </header>

      <div className="filters">
        <button 
          className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          Все задачи
        </button>
        <button 
          className={`filter-btn ${filter === 'active' ? 'active' : ''}`}
          onClick={() => setFilter('active')}
        >
          Активные задачи
        </button>
        <button 
          className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
          onClick={() => setFilter('completed')}
        >
          Завершенные задачи
        </button>
      </div>

      <div className="table-container">
        <table className="task-table">
          <thead>
            <tr>
              <th>Название</th>
              <th>Описание</th>
              <th>Статус</th>
              <th>Приоритет</th>
              <th>Дата создания</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filteredTasks.length === 0 ? (
              <tr>
                <td colSpan="6" className="empty-message">Нет задач</td>
              </tr>
            ) : (
              filteredTasks.map(task => (
                <tr key={task.id}>
                  <td 
                    onClick={() => handleCellClick(task.id, 'title', task.title)}
                    className="editable-cell"
                  >
                    {editingCell?.taskId === task.id && editingCell?.field === 'title' ? (
                      <input
                        ref={editInputRef}
                        type="text"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onBlur={handleEditBlur}
                        onKeyDown={handleEditKeyDown}
                        className="cell-input"
                      />
                    ) : task.title}
                  </td>
                  <td 
                    onClick={() => handleCellClick(task.id, 'description', task.description)}
                    className="editable-cell"
                  >
                    {editingCell?.taskId === task.id && editingCell?.field === 'description' ? (
                      <input
                        ref={editInputRef}
                        type="text"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onBlur={handleEditBlur}
                        onKeyDown={handleEditKeyDown}
                        className="cell-input"
                      />
                    ) : task.description}
                  </td>
                  <td className="status-cell">
                    <select
                      value={task.status}
                      onChange={(e) => handleStatusChange(task.id, e.target.value)}
                      className={`status-select ${getStatusClass(task.status)}`}
                    >
                      <option value="Активная задача">Активная задача</option>
                      <option value="Задача выполнена">Задача выполнена</option>
                      <option value="Задача отменена">Задача отменена</option>
                    </select>
                  </td>
                  <td 
                    onClick={() => handleCellClick(task.id, 'priority', task.priority)}
                    className="editable-cell"
                  >
                    {editingCell?.taskId === task.id && editingCell?.field === 'priority' ? (
                      <select
                        ref={editInputRef}
                        value={editValue}
                        onChange={(e) => {
                          setEditValue(e.target.value);
                          setTasks(tasks.map(t => 
                            t.id === task.id ? { ...t, priority: e.target.value } : t
                          ));
                          setEditingCell(null);
                          setEditValue('');
                        }}
                        onBlur={() => {
                          setEditingCell(null);
                          setEditValue('');
                        }}
                        className="cell-input"
                        autoFocus
                      >
                        <option value="Высокий">Высокий</option>
                        <option value="Средний">Средний</option>
                        <option value="Низкий">Низкий</option>
                      </select>
                    ) : (
                      <span className={`priority-badge priority-${task.priority.toLowerCase()}`}>
                        {task.priority}
                      </span>
                    )}
                  </td>
                  <td>{task.createdDate}</td>
                  <td>
                    <button 
                      className="delete-btn"
                      onClick={() => handleDeleteTask(task.id)}
                      title="Удалить задачу"
                    >
                      🗑️
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showPopup && (
        <div className="popup-overlay" onClick={() => setShowPopup(false)}>
          <div className="popup" onClick={e => e.stopPropagation()}>
            <h2>Создать задачу</h2>
            <div className="form-group">
              <label>Название задачи *</label>
              <input
                type="text"
                value={newTask.title}
                onChange={(e) => setNewTask({...newTask, title: e.target.value})}
                placeholder="Введите название"
                className={errors.title ? 'error' : ''}
              />
              {errors.title && <span className="error-message">{errors.title}</span>}
            </div>
            <div className="form-group">
              <label>Описание задачи *</label>
              <textarea
                value={newTask.description}
                onChange={(e) => setNewTask({...newTask, description: e.target.value})}
                placeholder="Введите описание"
                className={errors.description ? 'error' : ''}
              />
              {errors.description && <span className="error-message">{errors.description}</span>}
            </div>
            <div className="form-group">
              <label>Приоритет *</label>
              <select
                value={newTask.priority}
                onChange={(e) => setNewTask({...newTask, priority: e.target.value})}
                className={errors.priority ? 'error' : ''}
              >
                <option value="Высокий">Высокий</option>
                <option value="Средний">Средний</option>
                <option value="Низкий">Низкий</option>
              </select>
              {errors.priority && <span className="error-message">{errors.priority}</span>}
            </div>
            <div className="form-group">
              <label>Статус *</label>
              <select
                value={newTask.status}
                onChange={(e) => setNewTask({...newTask, status: e.target.value})}
                className={errors.status ? 'error' : ''}
              >
                <option value="Активная задача">Активная задача</option>
                <option value="Задача выполнена">Задача выполнена</option>
                <option value="Задача отменена">Задача отменена</option>
              </select>
              {errors.status && <span className="error-message">{errors.status}</span>}
            </div>
            <div className="popup-buttons">
              <button className="cancel-btn" onClick={() => setShowPopup(false)}>
                Отмена
              </button>
              <button className="submit-btn" onClick={handleAddTask}>
                Создать задачу
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
