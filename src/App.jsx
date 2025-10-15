// import React, { useState } from 'react';
// import './App.css';


// const App = () => {

//   const [todos, setTodos] = useState([]);

//   const [inputValue, setInputValue] = useState('');

//   const handleAddTodo = () => {
//     if (inputValue.trim() === '') return; // Corrected: Added 'return' statement to guard against empty input

//     const newTodo = {
//       id: Date.now(), 
//       text: inputValue.trim(), 
//       completed: false,
//     };

//     setTodos(prevTodos => [...prevTodos, newTodo]);
//     setInputValue('');
//   };

//   /**
//    * Toggles the completion status of a todo item.
//    * @param {number} id The ID of the todo to toggle.
//    */
//   const handleToggleTodo = (id) => {
//     setTodos(prevTodos => 
//       prevTodos.map(todo => 
//         todo.id === id ? { ...todo, completed: !todo.completed } : todo
//       )
//     );
//   };

//   /**
//    * Deletes a todo item from the list.
//    * @param {number} id The ID of the todo to delete.
//    */
//   const handleDeleteTodo = (id) => {
//     // Filter out the task with the given id, creating a new array
//     setTodos(prevTodos => prevTodos.filter(todo => todo.id !== id));
//   };

//   // --- Rendering ---

//   const tasksRemaining = todos.filter(todo => !todo.completed).length;

// return (
//     // Minimal outer container
//     <div style={{ margin: '100px', border: '0.5px solid #ccc', padding: '30px' }}>
//       {/* Minimal inner app container */}
//       <div>
//         <h1>
//           To-Do Application
//         </h1>
        
//         {/* Input Section */}
//         <div>
//           <input
//             type="text"
//             style = {{ padding: '10px',  border: '1px solid #ccc', borderRadius: '20px' }}
//             placeholder="Add a new task..."
//             value={inputValue}
//             onChange={(e) => setInputValue(e.target.value)}
//             // Allows 'Enter' key to trigger adding a task
//             onKeyPress={(e) => {
//               if (e.key === 'Enter') handleAddTodo();
//             }}
//           />
//           <button
//             onClick={handleAddTodo}
//             style = {{ marginLeft: '10px',borderRadius: '20px' }}
//             disabled={inputValue.trim() === ''}
//           >
//             Add
//           </button>
//         </div>

//         {/* List Section */}
//         <ul>
//           {todos.length === 0 ? (
//             <p>
//               All done! Time to relax.
//             </p>
//           ) : (
//             todos.map(todo => (
//               <li
//                 key={todo.id}
//                 // Inline style added for clarity without CSS framework
//                 style={{ listStyleType: 'none', margin: '5px 0', border: '0.5px solid #ccc', padding: '10px', display: 'flex', justifyContent: 'space-between' }}
//               >
//                 {/* Task Text and Toggle Area */}
//                 <div 
//                   onClick={() => handleToggleTodo(todo.id)}
//                   role="checkbox"
//                   aria-checked={todo.completed}
//                   style={{ cursor: 'pointer', textDecoration: todo.completed ? 'line-through' : 'none' }}
//                 >
//                   {/* Simple text marker instead of SVG */}
//                   <span>
//                     {todo.completed ? '[X] ' : '[ ] '}
//                   </span>
                  
//                   {/* Task Text */}
//                   <span> 
//                     {todo.text}
//                   </span>
//                 </div>
                
//                 {/* Delete Button */}
//                 <button
//                   onClick={(e) => {
//                     e.stopPropagation(); // Stop event from triggering the toggle
//                     handleDeleteTodo(todo.id);
//                   }}
//                   aria-label={`Delete task: ${todo.text}`}
//                 >
//                   Delete
//                 </button>
//               </li>
//             ))
//           )}
//         </ul>

//         {/* Summary */}
//         <div style={{ marginTop: '15px'}}>
//           {tasksRemaining} tasks remaining.
//         </div>
//       </div>
//     </div>
//   );
// };

// export default App;


import React, { useState, useEffect } from 'react';
// 1. Import Firebase functions
import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc,
  query, // Used for queries, though not strictly necessary for this basic setup
} from 'firebase/firestore';

// 2. Import your Firebase configuration
import firebaseConfig from './firebaseConfig.js';
import './App.css';

// 3. Initialize Firebase and Firestore
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const todosCollectionRef = collection(db, 'todos'); // Reference to the 'todos' collection

const App = () => {

  const [todos, setTodos] = useState([]);
  const [inputValue, setInputValue] = useState('');
  // State to track loading status
  const [loading, setLoading] = useState(true); 

  // --- Data Synchronization (Read Operation) ---
  useEffect(() => {
    // Function to fetch data from Firestore
    const getTodos = async () => {
      try {
        setLoading(true);
        const q = query(todosCollectionRef);
        const data = await getDocs(q);
        
        // Map the data to include the Firestore document ID (important for updates/deletes)
        setTodos(data.docs.map(doc => ({ 
          ...doc.data(), 
          id: doc.id // This is the unique Firestore document ID
        })));
      } catch (error) {
        console.error("Error fetching todos: ", error);
      } finally {
        setLoading(false);
      }
    };

    getTodos();
    // Empty dependency array means this runs only once on mount
  }, []); 

  // --- CRUD Operations (Create, Update, Delete) ---

  const handleAddTodo = async () => {
    if (inputValue.trim() === '') return;

    // The data to be stored in the Firestore document
    const newTodoData = {
      text: inputValue.trim(), 
      completed: false,
      // You can add a timestamp here for ordering: createdAt: Date.now()
    };

    try {
      // 4. CREATE: Add the document to Firestore
      const docRef = await addDoc(todosCollectionRef, newTodoData);
      
      // Update local state with the new data + the Firestore-generated ID
      const newTodo = { ...newTodoData, id: docRef.id };
      setTodos(prevTodos => [...prevTodos, newTodo]);
      setInputValue('');
    } catch (error) {
      console.error("Error adding document: ", error);
    }
  };

  /**
   * Toggles the completion status of a todo item.
   * @param {string} id The Firestore document ID of the todo to toggle.
   * @param {boolean} currentCompletion The current completion status.
   */
  const handleToggleTodo = async (id, currentCompletion) => {
    try {
      // Create a reference to the specific document
      const todoDoc = doc(db, 'todos', id);
      
      // 5. UPDATE: Update the 'completed' field in Firestore
      await updateDoc(todoDoc, {
        completed: !currentCompletion
      });

      // Update local state (Optimistic UI update is faster, but this is safer)
      setTodos(prevTodos => 
        prevTodos.map(todo => 
          todo.id === id ? { ...todo, completed: !todo.completed } : todo
        )
      );
    } catch (error) {
      console.error("Error toggling document: ", error);
    }
  };

  /**
   * Deletes a todo item from the list.
   * @param {string} id The Firestore document ID of the todo to delete.
   */
  const handleDeleteTodo = async (id) => {
    try {
      // Create a reference to the specific document
      const todoDoc = doc(db, 'todos', id);
      
      // 6. DELETE: Delete the document from Firestore
      await deleteDoc(todoDoc);

      // Update local state
      setTodos(prevTodos => prevTodos.filter(todo => todo.id !== id));
    } catch (error) {
      console.error("Error deleting document: ", error);
    }
  };

  // --- Rendering ---

  const tasksRemaining = todos.filter(todo => !todo.completed).length;

return (
    <div style={{ margin: '100px', border: '0.5px solid #ccc', padding: '30px' }}>
      <div>
        <h1>
          To-Do Application
        </h1>
        
        {/* Input Section */}
        <div>
          <input
            type="text"
            style = {{ padding: '10px',  border: '1px solid #ccc', borderRadius: '20px' }}
            placeholder="Add a new task..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter') handleAddTodo();
            }}
          />
          <button
            onClick={handleAddTodo}
            style = {{ marginLeft: '10px',borderRadius: '20px' }}
            disabled={inputValue.trim() === ''}
          >
            Add
          </button>
        </div>

        {/* Loading Indicator */}
        {loading && <p>Loading tasks...</p>}

        {/* List Section */}
        {!loading && (
          <ul>
            {todos.length === 0 ? (
              <p>
                All done! Time to relax.
              </p>
            ) : (
              todos.map(todo => (
                <li
                  key={todo.id}
                  style={{ listStyleType: 'none', margin: '5px 0', border: '0.5px solid #ccc', padding: '10px', display: 'flex', justifyContent: 'space-between' }}
                >
                  {/* Task Text and Toggle Area - NOTE: Passes current completion status */}
                  <div 
                    onClick={() => handleToggleTodo(todo.id, todo.completed)}
                    role="checkbox"
                    aria-checked={todo.completed}
                    style={{ cursor: 'pointer', textDecoration: todo.completed ? 'line-through' : 'none' }}
                  >
                    <span>
                      {todo.completed ? '[X] ' : '[ ] '}
                    </span>
                    <span> 
                      {todo.text}
                    </span>
                  </div>
                  
                  {/* Delete Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation(); 
                      handleDeleteTodo(todo.id);
                    }}
                    aria-label={`Delete task: ${todo.text}`}
                  >
                    Delete
                  </button>
                </li>
              ))
            )}
          </ul>
        )}

        {/* Summary */}
        <div style={{ marginTop: '15px'}}>
          {tasksRemaining} tasks remaining.
        </div>
      </div>
    </div>
  );
};

export default App;