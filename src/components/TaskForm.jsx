import { useState } from "react";

function TaskForm({ addTodo }) {

  const [task, setTask] = useState("");

  const [error, setError] = useState("");

  const handleSubmit = (e) => {

    e.preventDefault();

    if (task.trim() === "") {
      setError("Write a task before adding it.");
      return;
    }

    addTodo(task.trim());

    setTask("");
    setError("");
  };

  return (
    <form
      className="task-form"
      onSubmit={handleSubmit}
    >

      <div className="input-wrapper">

        <span className="search-icon">✦</span>

        <input
          type="text"
          placeholder="What needs to be done?"
          value={task}
          onChange={(e) => {
            setTask(e.target.value);
            if (error) setError("");
          }}
          aria-label="New task"
        />

      </div>

      <button className="add-btn" type="submit">
        + Add Task
      </button>

      {error && <p className="form-error" role="alert">{error}</p>}

    </form>
  );
}

export default TaskForm;