import "./App.css";
import { db } from "./config/firbase.js";
import { doc, getDocs, collection, setDoc } from "firebase/firestore";
import { useState, useEffect } from "react";

const DOC_ID = "12345";

function App() {
  const [todos, setTodos] = useState([]);
  const [input, setInput] = useState("");
  const [editId, setEditId] = useState(null);
  const [editText, setEditText] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    async function getData() {
      try {
        const querySnapshot = await getDocs(collection(db, "todos"));
        let stored = [];
        querySnapshot.forEach((doc) => {
          if (doc.data().todos) stored = doc.data().todos;
        });
        setTodos(
          stored.map((item, i) =>
            typeof item === "string" ? { id: Date.now() + i, text: item } : item
          )
        );
      } catch (e) {
        alert("Error getting documents: " + e);
      } finally {
        setLoading(false);
      }
    }
    getData();
  }, []);

  const saveTodos = async (next) => {
    setLoading(true);
    try {
      await setDoc(doc(db, "todos", DOC_ID), { todos: next });
    } catch (e) {
      alert("Error saving to database: " + e);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    if (input.trim() === "") {
      alert("Please enter a todo");
      return;
    }
    const next = [...todos, { id: Date.now(), text: input.trim() }];
    setTodos(next);
    saveTodos(next);
    setInput("");
  };

  const handleEdit = (todo) => {
    setEditId(todo.id);
    setEditText(todo.text);
  };

  const handleSaveEdit = (id) => {
    if (editText.trim() === "") {
      alert("Todo cannot be empty");
      return;
    }
    const next = todos.map((t) =>
      t.id === id ? { ...t, text: editText.trim() } : t
    );
    setTodos(next);
    saveTodos(next);
    setEditId(null);
    setEditText("");
  };

  const handleDelete = (id) => {
    const next = todos.filter((t) => t.id !== id);
    setTodos(next);
    saveTodos(next);
  };

  const handleDeleteAll = () => {
    if (todos.length === 0) {
      alert("No todos to delete");
      return;
    }
    if (window.confirm("Are you sure you want to delete all todos?")) {
      setTodos([]);
      saveTodos([]);
    }
  };

  return (
    <div className="App">
      {loading && (
        <div className="blur">
          <div className="loader"></div>
        </div>
      )}

      <div className="todo-card">
        <h1 className="todo-title">My Todos</h1>
        <p className="todo-subtitle">
          {todos.length} task{todos.length === 1 ? "" : "s"} remaining
        </p>

        <div className="input-row">
          <input
            className="todo-input"
            placeholder="Enter a new todo..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          />
          <button className="btn-add" onClick={handleAdd}>
            Add
          </button>
        </div>

        {todos.length === 0 ? (
          <div className="empty-state">No todos yet. Add one above!</div>
        ) : (
          <ul className="todo-list">
            {todos.map((todo) => (
              <li key={todo.id} className="todo-item">
                {editId === todo.id ? (
                  <div className="edit-row">
                    <input
                      className="edit-input"
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      onKeyDown={(e) =>
                        e.key === "Enter" && handleSaveEdit(todo.id)
                      }
                      autoFocus
                    />
                    <button
                      className="btn-save"
                      onClick={() => handleSaveEdit(todo.id)}
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <div className="item-row">
                    <span className="todo-text">{todo.text}</span>
                    <div className="item-actions">
                      <button
                        className="btn-edit"
                        onClick={() => handleEdit(todo)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn-delete"
                        onClick={() => handleDelete(todo.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}

        {todos.length > 0 && (
          <button className="btn-delete-all" onClick={handleDeleteAll}>
            Delete All
          </button>
        )}
      </div>
    </div>
  );
}

export default App;
