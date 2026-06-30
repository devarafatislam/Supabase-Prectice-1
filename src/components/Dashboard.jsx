import React, { useState, useRef } from "react";
import {
  LogOut,
  Plus,
  Trash2,
  Edit,
  Search,
  X,
  Upload,
  Image as ImageIcon,
  Calendar,
  Clock,
  Sparkles,
  CheckCircle2,
  AlertTriangle
} from "lucide-react";
import { useEffect } from "react";
import { supabase } from "../utils/supabase";


export default function Dashboard({ userEmail, onLogout }) {
  // Required dashboard states
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [page, setPage] = useState(1);

  // Auxiliary states
  const [dragActive, setDragActive] = useState(false);
  const [imagePayload, setImagePayload] = useState("https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop");
  const fileInputRef = useRef(null);

  const fetchtasks = async () => {
    const { data, error } = await supabase.from("task")
      .select("*");
    if (error) {
      console.error("Error fetching tasks:", error);
    } else {
      setTodos(data);
    }
  }

  useEffect(() => {
    fetchtasks();
  }, []);

  // Submit handler: Create or Update Todo
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    if (editingId !== null) {
      // Update Task
      const updatedState = {
        title,
        description,
        image: imagePayload,
      };

      const { data: updatedTasks, error } = await supabase.from("task").update(updatedState).eq("id", editingId).select().single();

      if (error) {
        console.error("Error updating task:", error);
      } else {

        setTodos(prev =>
          prev.map(todo =>
            todo.id === editingId
              ? updatedTasks
              : todo
          )
        );
      }
      setEditingId(null);
    } else {
      // Create Task
      const newTodo = {
        title,
        description,
        image: imagePayload,
      };
      const { data: createTasks, error } = await supabase.from("task").insert(newTodo).select().single();
      if (error) {
        console.error("Error creating task:", error);
      } else {
        setTodos([...prev, createTasks]);
      }
      setTodos(prev => [newTodo, ...prev]);
    }

    // Reset Form Fields
    setTitle("");
    setDescription("");
    setImagePayload("https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Populate form with selected todo
  const handleEdit = (todo) => {
    setTitle(todo.title);
    setDescription(todo.description);
    setImagePayload(todo.image);
    setEditingId(todo.id);

    // Scroll smoothly to form
    const formElement = document.getElementById("todo-form-container");
    if (formElement) {
      formElement.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  // Cancel editing mode
  const handleCancel = () => {
    setTitle("");
    setDescription("");
    setImagePayload("https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop");
    setEditingId(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Delete matching todo
  const handleDelete = async (id) => {
    const { error } = await supabase.from("task").delete().eq("id", id);

    if (error) {
      console.error("Error deleting task:", error);
    } else {
      setTodos(prev => prev.filter(todo => todo.id !== id));
      if (editingId === id) {
        handleCancel();
      }
    }
  };

  // Trigger logout
  const handleLogoutClick = () => {
    onLogout();
  };

  // Increase visible items count via page state (increments by 1, resulting in +3 visible cards)
  const handleLoadMore = () => {
    setPage(prev => prev + 1);
  };

  // Search input change handler
  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    // Reset page on search to show starting results nicely
    setPage(1);
  };

  // Filters todos (case insensitive, searches title and description)
  const filteredTodos = () => {
    return todos.filter(todo =>
      todo.title.toLowerCase().includes(search.toLowerCase()) ||
      todo.description.toLowerCase().includes(search.toLowerCase())
    );
  };

  // Handles raw image uploads via state
  const handleImageFile = (file) => {
    if (file && file.type.startsWith("image/")) {
      const inlineUrl = URL.createObjectURL(file);
      setImagePayload(inlineUrl);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleImageFile(e.dataTransfer.files[0]);
    }
  };

  // Paged slice calculation: 6 initially + 3 per extra page
  const itemsLimit = 6 + (page - 1) * 3;
  const listToRender = filteredTodos();
  const visibleTodos = listToRender.slice(0, itemsLimit);

  return (
    <div id="dashboard-wrapper" className="min-h-screen bg-[#050816] text-white py-8 px-4 sm:px-6 lg:px-8 relative overflow-x-hidden">
      {/* Visual Ambient Background Accents */}
      <div className="absolute top-[10%] right-[-15%] w-150 h-150 rounded-full bg-indigo-950/20 blur-[130px] pointer-events-none" />
      <div className="absolute bottom-[20%] left-[-15%] w-150 h-150 rounded-full bg-violet-950/15 blur-[130px] pointer-events-none" />

      <div className="max-w-6xl mx-auto space-y-10 relative z-10">

        {/* Top Area header */}
        <header id="dashboard-header" className="flex flex-col sm:flex-row items-center justify-between gap-6 bg-white/2 border border-white/6 backdrop-blur-md px-6 py-4 rounded-2xl shadow-xl">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-12 h-12 rounded-full bg-linear-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-semibold text-lg border border-white/10 shadow-lg">
                {userEmail ? userEmail.charAt(0).toUpperCase() : "U"}
              </div>
              <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-[#050816]" />
            </div>
            <div className="text-left">
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block">SIGNED IN AS</span>
              <span id="user-email-display" className="text-sm font-medium text-white/90">{userEmail || "guest@example.com"}</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden md:flex items-center gap-1.5 px-3 py-1 bg-white/4 border border-white/6 rounded-full text-xs text-gray-400">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              SaaS Task Dashboard
            </span>
            <button
              id="logout-btn"
              onClick={handleLogoutClick}
              className="flex items-center gap-2 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 hover:border-red-500/30 text-red-400 text-xs font-semibold rounded-xl transition-all cursor-pointer shadow-md"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </header>

        {/* Form and Preview Layout details */}
        <div id="todo-form-container" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* Main Todo Input Form */}
          <section className="lg:col-span-7 bg-white/3 border border-white/5 backdrop-blur-xl rounded-2xl p-6 sm:p-8 shadow-2xl relative">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold tracking-tight text-white font-display flex items-center gap-2">
                  <CheckCircle2 className="w-5.5 h-5.5 text-indigo-400" />
                  {editingId !== null ? "Edit Project Task" : "Create Modern Task"}
                </h2>
                <p className="text-xs text-gray-400 mt-1">
                  {editingId !== null ? "Modify this item's visual information below" : "Plan, style, and save offline cards instantaneously"}
                </p>
              </div>
              {editingId !== null && (
                <span className="px-2.5 py-1 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-lg text-[10px] font-bold tracking-wider uppercase animate-pulse">
                  Editing Mode
                </span>
              )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <label className="text-[11px] font-semibold text-gray-300 uppercase tracking-wider block">Task Title</label>
                <input
                  id="todo-title-input"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Integrate Stripe Checkout Module"
                  className="w-full px-4 py-2.5 bg-white/2 border border-white/5 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500/30 transition-all font-sans"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-semibold text-gray-300 uppercase tracking-wider block">Detailed Description</label>
                <textarea
                  id="todo-description-input"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Explain requirements, steps, and key outcomes..."
                  rows={3}
                  className="w-full px-4 py-2.5 bg-white/2 border border-white/5 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500/30 transition-all resize-none"
                  required
                />
              </div>

              {/* Advanced Image Upload with Drag & Drop */}
              <div className="space-y-2">
                <label className="text-[11px] font-semibold text-gray-300 uppercase tracking-wider block">Image Attachment</label>

                <div
                  id="image-dropzone"
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-xl p-6 text-center transition-all cursor-pointer relative ${dragActive
                    ? "border-indigo-400 bg-indigo-500/5"
                    : "border-white/8 bg-white/1 hover:bg-white/3 hover:border-white/15"
                    }`}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleImageFile(e.target.files[0]);
                      }
                    }}
                  />

                  <div className="flex flex-col items-center justify-center gap-2">
                    <div className="p-3 bg-white/4 border border-white/6 rounded-xl text-gray-400">
                      <Upload className="w-5 h-5 text-indigo-400" />
                    </div>
                    <p className="text-xs text-white/95 font-medium mt-1">
                      Drag &amp; drop an image, or <span className="text-indigo-400 underline decoration-indigo-400/30">browse files</span>
                    </p>
                    <p className="text-[11px] text-gray-500">Supports JPG, PNG, GIF formats</p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  id="submit-todo-btn"
                  type="submit"
                  className="flex-1 py-3 px-4 bg-white hover:bg-neutral-200 text-[#050816] font-semibold rounded-xl text-sm tracking-wide transition-all duration-200 cursor-pointer flex items-center justify-center gap-2 shadow-[0_4px_20px_rgba(255,255,255,0.08)]"
                >
                  <Plus className="w-4 h-4 text-[#050816] stroke-[2.5]" />
                  {editingId !== null ? "Update Task" : "Add Task"}
                </button>

                {editingId !== null && (
                  <button
                    id="cancel-edit-btn"
                    type="button"
                    onClick={handleCancel}
                    className="py-3 px-4 bg-white/4 hover:bg-white/8 border border-white/8 text-white text-sm font-semibold rounded-xl transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </section>

          {/* Form Image Preview Area */}
          <aside className="lg:col-span-5 h-full flex flex-col justify-between space-y-4">
            <div className="bg-white/3 border border-white/5 backdrop-blur-xl rounded-2xl p-6 shadow-2xl h-full flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block mb-4">COVER PREVIEW</span>
                <div id="image-preview" className="aspect-video w-full rounded-xl overflow-hidden bg-white/2 border border-white/5 flex items-center justify-center relative group">
                  {imagePayload ? (
                    <>
                      <img
                        src={imagePayload}
                        alt="Task Attachment Preview"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover animate-fade-in"
                      />
                      <div className="absolute inset-0 bg-linear-to-t from-black/60 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3 pointer-events-none">
                        <span className="text-[10px] text-white/80 bg-black/40 backdrop-blur-md px-2 py-0.5 rounded">Active Attachment</span>
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-gray-500 p-4">
                      <ImageIcon className="w-8 h-8 stroke-[1.5]" />
                      <p className="text-xs">No cover image set.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Instructions or status inside Sidebar Card */}
              <div className="mt-6 pt-6 border-t border-white/6 text-left">
                <h4 className="text-xs font-semibold text-gray-300 flex items-center gap-1.5 mb-1.5">
                  <Clock className="w-3.5 h-3.5 text-indigo-400" />
                  Realtime Offline Architecture
                </h4>
                <p className="text-[11px] text-gray-400 leading-relaxed">
                  Your tasks reside securely inside this browser context. Adding, editing, and uploading pictures modifies responsive layouts instantly without server roundtrips.
                </p>
              </div>
            </div>
          </aside>
        </div>

        {/* Search Input Area */}
        <section id="search-section" className="bg-white/3 border border-white/5 backdrop-blur-xl p-4 sm:p-5 rounded-2xl shadow-xl flex items-center gap-3">
          <div className="relative flex-1">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              id="search-input"
              type="text"
              value={search}
              onChange={handleSearchChange}
              placeholder="Search your tasks..."
              className="w-full pl-11 pr-4 py-2.5 bg-white/2 border border-white/5 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500/30 transition-all font-sans"
            />
            {search && (
              <button
                id="search-clear-btn"
                onClick={() => { setSearch(""); setPage(1); }}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white cursor-pointer transition-colors"
                type="button"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </section>

        {/* Todo Grid Area */}
        <main id="todo-grid-container" className="space-y-8">
          <div className="flex items-center justify-between border-b border-white/6 pb-4">
            <div className="text-left">
              <h3 className="text-lg font-bold tracking-tight text-white font-display">
                Your Scheduled Tasks
              </h3>
              <p className="text-xs text-gray-400">
                Found {listToRender.length} task{listToRender.length !== 1 && "s"} in pipeline
              </p>
            </div>

            {search && (
              <span className="px-3 py-1 bg-indigo-500/15 border border-indigo-500/20 text-indigo-400 rounded-full text-[11px] font-medium flex items-center gap-1.5">
                Filtered Out {listToRender.length === todos.length ? "none" : `${todos.length - listToRender.length} hidden`}
              </span>
            )}
          </div>

          {visibleTodos.length === 0 ? (
            <div id="no-todos-placeholder" className="py-20 text-center bg-white/2 border border-white/6 rounded-2xl flex flex-col items-center justify-center gap-4 p-8">
              <div className="p-4 bg-white/4 border border-white/6 rounded-2xl text-gray-400">
                <AlertTriangle className="w-8 h-8 text-amber-500/80 stroke-[1.5]" />
              </div>
              <div className="max-w-md">
                <h4 className="text-base font-semibold text-white/90">No tasks found</h4>
                <p className="text-xs text-gray-400 mt-1">
                  We couldn&apos;t find matching records. Try drafting a new item or widening your filter terms.
                </p>
              </div>
            </div>
          ) : (
            <div id="todo-cards-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {visibleTodos.map((todo) => (
                <article
                  key={todo.id}
                  id={`todo-card-${todo.id}`}
                  className="group bg-white/3 border border-white/5 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 hover:border-white/18 flex flex-col justify-between"
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-neutral-900 border-b border-white/5">
                    <img
                      src={todo.image}
                      alt={todo.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute top-3 right-3 bg-[#050816]/70 backdrop-blur-md px-2.5 py-1 rounded-lg text-[10px] font-semibold tracking-wider text-gray-300 border border-white/6 flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-indigo-400" />
                      {todo.createdAt}
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="text-left space-y-2">
                      <h4 className="text-base font-bold text-white group-hover:text-indigo-400 transition-colors line-clamp-1">
                        {todo.title}
                      </h4>
                      <p className="text-xs text-gray-400 leading-relaxed line-clamp-3 font-sans">
                        {todo.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/5">
                      <button
                        id={`btn-edit-todo-${todo.id}`}
                        onClick={() => handleEdit(todo)}
                        className="p-2 bg-white/4 hover:bg-indigo-500/10 border border-white/6 hover:border-indigo-500/20 text-gray-400 hover:text-indigo-400 rounded-lg transition-all cursor-pointer"
                        title="Edit Task"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        id={`btn-delete-todo-${todo.id}`}
                        onClick={() => handleDelete(todo.id)}
                        className="p-2 bg-white/4 hover:bg-red-500/10 border border-white/6 hover:border-red-500/20 text-gray-400 hover:text-red-400 rounded-lg transition-all cursor-pointer"
                        title="Delete Task"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Load More Button */}
          {listToRender.length > visibleTodos.length && (
            <div className="flex justify-center pt-4">
              <button
                id="load-more-btn"
                onClick={handleLoadMore}
                className="py-3 px-6 bg-white/4 hover:bg-white/8 border border-white/6 text-white hover:text-white font-semibold rounded-xl text-sm transition-all cursor-pointer shadow-md"
              >
                Load More
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
