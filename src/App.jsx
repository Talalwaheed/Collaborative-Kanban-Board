import React, { useState, useRef, useEffect, useCallback } from 'react';
import { io } from 'socket.io-client';
import { 
  Check, X, ChevronDown, Plus, Search, Filter, 
  ArrowUpDown, User, Users, Calendar, Flag, MoreHorizontal, LayoutGrid,
  Edit2, Trash2, CheckCircle, Settings, LogOut,
  CheckSquare, FileText, Bell, MessageSquare, PenTool,
  AlignLeft, ListTree, UserPlus, Menu, Home, FolderKanban, Zap, Layers,
  Eye, EyeOff
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

// --- MOCK MEMBERS ---
const MOCK_MEMBERS = [
  { id: 1, name: 'Ali', email: 'ali@example.com', avatarColor: '#7B68EE' },
  { id: 2, name: 'Sara', email: 'sara@example.com', avatarColor: '#4a9eff' },
  { id: 3, name: 'Talal', email: 'waheedtalal733@gmail.com', avatarColor: '#4caf50' }
];

const PRIORITY_COLORS = { urgent: '#f2453d', high: '#ffa116', normal: '#4a9eff', low: '#9a9a9a' };
const API_URL = 'http://localhost:5000/api';
const SOCKET_URL = 'http://localhost:5000';

// --- CUSTOM HOOKS ---
function useClickOutside(handler) {
  const ref = useRef(null);
  useEffect(() => {
    function handleClickOutside(event) { if (ref.current && !ref.current.contains(event.target)) handler(); }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [handler]);
  return ref;
}

// --- COLOR THEMES ---
const GREY_THEME = { textColor: '#9a9a9a', pillBg: '#2b2b2e', colBg: 'rgba(255,255,255,0.02)', icon: <div className="w-3 h-3 rounded-full border-[2px] border-[#9a9a9a]"></div> };
const BLUE_THEME = { textColor: '#ffffff', pillBg: '#0052cc', colBg: 'rgba(0, 82, 204, 0.08)', icon: <div className="w-3 h-3 rounded-full bg-[#ffffff] border-[2px] border-[#ffffff]"></div> };
const GREEN_THEME = { textColor: '#ffffff', pillBg: '#0f5132', colBg: 'rgba(15, 81, 50, 0.08)', icon: <Check size={12} strokeWidth={3} className="text-[#ffffff] bg-[#ffffff40] rounded-full p-[1px]" /> };

const STATUS_CONFIG = {
  'todo': GREY_THEME, 'to-do': GREY_THEME,
  'inprogress': BLUE_THEME, 'in-progress': BLUE_THEME,
  'complete': GREEN_THEME, 'completed': GREEN_THEME
};

const DEFAULT_GROUP_CONFIG = { textColor: '#ffffff', pillBg: '#926b00', colBg: 'rgba(146, 107, 0, 0.08)', icon: <div className="w-3 h-3 rounded-full border-[2px] border-[#ffffff]"></div> };

// --- COMPONENTS ---

// 1. Login Page
const LoginPage = ({ onAuth }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    onAuth(isLogin ? 'login' : 'register', { email, password, name: name || 'User' });
  };

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center font-sans relative w-full m-0 p-0">
      <div className="w-full max-w-[400px] bg-[#191919] p-8 rounded-xl shadow-2xl border border-[#333] z-10">
        <h2 className="text-2xl font-bold text-center text-white mb-2">{isLogin ? 'Welcome back!' : 'Create an Account'}</h2>
        <p className="text-center text-[#9a9a9a] text-sm mb-6">
          {isLogin ? "Don't have an account?" : "Already have an account?"} 
          <span onClick={() => setIsLogin(!isLogin)} className="text-[#7B68EE] hover:text-[#8a7af0] hover:underline cursor-pointer ml-1 font-semibold">
            {isLogin ? 'Sign up' : 'Log in'}
          </span>
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {!isLogin && <input type="text" placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} required className="w-full px-4 py-2.5 bg-[#2b2b2e] rounded-lg border border-[#333] focus:border-[#7B68EE] outline-none text-sm text-white placeholder-[#9a9a9a] transition-all" />}
          <input type="email" placeholder="Work email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full px-4 py-2.5 bg-[#2b2b2e] rounded-lg border border-[#333] focus:border-[#7B68EE] outline-none text-sm text-white placeholder-[#9a9a9a] transition-all" />
          
          <div className="relative w-full">
            <input 
              type={showPassword ? "text" : "password"} 
              placeholder="Password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
              className="w-full px-4 py-2.5 pr-10 bg-[#2b2b2e] rounded-lg border border-[#333] focus:border-[#7B68EE] outline-none text-sm text-white placeholder-[#9a9a9a] transition-all" 
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9a9a9a] hover:text-white transition-colors flex items-center justify-center">
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <button type="submit" className="w-full py-2.5 bg-[#7B68EE] hover:bg-[#6a5acd] text-white font-bold text-sm rounded-lg transition-colors mt-2 shadow-sm">{isLogin ? 'Log In' : 'Sign Up'}</button>
        </form>
      </div>
    </div>
  );
};

// 2. Custom Date Picker
const CustomDatePicker = ({ selectedDate, onSelect }) => {
  const [currentMonth, setCurrentMonth] = useState(selectedDate ? new Date(selectedDate) : new Date());
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const blanks = Array.from({ length: firstDayOfMonth }, (_, i) => i);
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  const handleDateClick = (day) => {
    const selected = new Date(year, month, day);
    const offset = selected.getTimezoneOffset() * 60000;
    const localISOTime = (new Date(selected.getTime() - offset)).toISOString().split('T')[0];
    onSelect(localISOTime);
  };

  return (
    <div className="p-3 w-64 bg-[#2b2b2e] border border-[#ffffff14] rounded-lg shadow-2xl text-[#ffffff] text-sm font-sans z-50">
      <div className="flex justify-between items-center mb-4">
        <button onClick={() => setCurrentMonth(new Date(year, month - 1, 1))} className="p-1 hover:bg-[#333336] rounded">&lt;</button>
        <span className="font-bold">{monthNames[month]} {year}</span>
        <button onClick={() => setCurrentMonth(new Date(year, month + 1, 1))} className="p-1 hover:bg-[#333336] rounded">&gt;</button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs text-[#9a9a9a] mb-2 font-medium">{['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => <div key={d}>{d}</div>)}</div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {blanks.map(b => <div key={`blank-${b}`} />)}
        {days.map(d => {
          const isSelected = selectedDate && new Date(selectedDate).getDate() === d && new Date(selectedDate).getMonth() === month && new Date(selectedDate).getFullYear() === year;
          return <button key={d} onClick={() => handleDateClick(d)} className={`p-1 w-7 h-7 mx-auto rounded-full flex items-center justify-center transition-all ${isSelected ? 'bg-[#7B68EE] text-[#ffffff] font-bold shadow-md' : 'hover:bg-[#333336]'}`}>{d}</button>
        })}
      </div>
      <div className="h-px bg-[#ffffff14] my-2 mt-3"></div>
      <button onClick={() => onSelect(null)} className="w-full p-2 text-xs text-[#9a9a9a] hover:text-[#ffffff] hover:bg-[#333336] rounded">Clear date</button>
    </div>
  );
};

// 3. Subtask Row Component
const SubtaskRow = ({ subtask, onUpdate, onDelete }) => {
  const [activePopover, setActivePopover] = useState(null);
  const popoverRef = useClickOutside(() => setActivePopover(null));
  const togglePopover = (type, e) => { e.stopPropagation(); setActivePopover(prev => prev === type ? null : type); };
  const isOverdue = subtask.dueDate && new Date(subtask.dueDate) < new Date(new Date().setHours(0,0,0,0)) && !subtask.isCompleted;

  const assigneeObj = typeof subtask.assignee === 'object' && subtask.assignee !== null 
    ? subtask.assignee 
    : MOCK_MEMBERS.find(m => m.id === subtask.assignee);

  return (
    <div ref={popoverRef} className="flex items-center justify-between group bg-[#191919] p-1.5 rounded border border-[#ffffff08] hover:border-[#ffffff14] transition-colors mt-1">
      <div className="flex items-center gap-2 overflow-hidden flex-1">
        <button onClick={() => onUpdate(subtask.id, { isCompleted: !subtask.isCompleted })}>
          {subtask.isCompleted ? <CheckCircle size={14} className="text-[#4caf50]" /> : <div className="w-3.5 h-3.5 rounded-full border border-[#9a9a9a]"></div>}
        </button>
        <span className={`text-xs truncate font-medium ${subtask.isCompleted ? 'text-[#9a9a9a] line-through' : 'text-[#ffffff]'}`}>{subtask.title}</span>
      </div>

      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="relative">
          <button onClick={(e) => togglePopover('priority', e)} className="p-1 rounded hover:bg-[#ffffff14] transition-colors border border-transparent hover:border-[#ffffff14]">
            <Flag size={12} className={subtask.priority ? "fill-current" : ""} color={subtask.priority ? PRIORITY_COLORS[subtask.priority] : "#9a9a9a"} />
          </button>
          {activePopover === 'priority' && (
            <div className="absolute top-7 right-0 z-40 w-36 bg-[#2b2b2e] border border-[#ffffff14] rounded-lg shadow-2xl py-1">
              {Object.entries(PRIORITY_COLORS).map(([prio, color]) => (
                <button key={prio} onClick={() => { onUpdate(subtask.id, { priority: prio }); setActivePopover(null); }} className="w-full text-left px-3 py-2 text-xs text-[#ffffff] hover:bg-[#333336] flex items-center gap-2 capitalize"><Flag size={12} fill={color} color={color} /> {prio}</button>
              ))}
              <div className="h-px bg-[#ffffff14] my-1"></div>
              <button onClick={() => { onUpdate(subtask.id, { priority: null }); setActivePopover(null); }} className="w-full text-left px-3 py-2 text-xs text-[#9a9a9a] hover:bg-[#333336]">Clear</button>
            </div>
          )}
        </div>

        <div className="relative">
          <button onClick={(e) => togglePopover('date', e)} className={`flex items-center justify-center gap-1 p-1 rounded hover:bg-[#ffffff14] transition-colors border border-transparent hover:border-[#ffffff14] ${subtask.dueDate ? 'bg-[#222] border-[#ffffff14]' : ''}`}>
            <Calendar size={12} className={isOverdue ? "text-[#f2453d]" : "text-[#9a9a9a]"} />
          </button>
          {activePopover === 'date' && <div className="absolute top-7 right-0 z-40"><CustomDatePicker selectedDate={subtask.dueDate} onSelect={(d) => { onUpdate(subtask.id, { dueDate: d }); setActivePopover(null); }} /></div>}
        </div>

        <div className="relative">
          <button onClick={(e) => togglePopover('assignee', e)} className="w-5 h-5 rounded-full flex items-center justify-center bg-[#222] border border-[#ffffff14] hover:border-[#ffffff30] transition-colors">
            {assigneeObj ? (
              <span className="text-[9px] font-bold text-[#ffffff]" style={{ backgroundColor: assigneeObj.avatarColor || '#7B68EE', width: '100%', height: '100%', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {assigneeObj.name?.charAt(0).toUpperCase() || 'U'}
              </span>
            ) : <User size={10} className="text-[#9a9a9a]" />}
          </button>
          {activePopover === 'assignee' && (
            <div className="absolute top-7 right-0 z-40 w-40 bg-[#2b2b2e] border border-[#ffffff14] rounded-lg shadow-2xl py-1">
              {MOCK_MEMBERS.map(m => (
                <button key={m.id} onClick={() => { onUpdate(subtask.id, { assignee: m.id }); setActivePopover(null); }} className="w-full text-left px-3 py-2 text-xs text-[#ffffff] hover:bg-[#333336] flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold shadow-sm" style={{ backgroundColor: m.avatarColor }}>{m.name.charAt(0)}</div><span className="font-medium">{m.name}</span>
                </button>
              ))}
              <div className="h-px bg-[#ffffff14] my-1"></div>
              <button onClick={() => { onUpdate(subtask.id, { assignee: null }); setActivePopover(null); }} className="w-full text-left px-3 py-2 text-xs text-[#9a9a9a] hover:bg-[#333336]">Unassign</button>
            </div>
          )}
        </div>

        <button onClick={() => onDelete(subtask.id)} className="p-1 text-[#9a9a9a] hover:text-[#f2453d] transition-colors"><Trash2 size={12} /></button>
      </div>
    </div>
  );
};

// 4. Task Card Component
const TaskCard = ({ task, onUpdate, onDelete, onDragStart, onDragEnterTask }) => {
  const [activePopover, setActivePopover] = useState(null);
  const popoverRef = useClickOutside(() => setActivePopover(null));
  
  const [editTitle, setEditTitle] = useState(task?.title || '');
  const [editDescription, setEditDescription] = useState(task?.description || '');
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [isEditingDescription, setIsEditingDescription] = useState(false);
  const [isAddingSubtask, setIsAddingSubtask] = useState(false);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');

  const togglePopover = (type, e) => { e.stopPropagation(); setActivePopover(prev => prev === type ? null : type); };
  
  const handleRenameSubmit = () => { if (editTitle.trim() && editTitle !== task.title) onUpdate(task._id, { title: editTitle.trim() }); else setEditTitle(task.title || ''); setIsEditingTitle(false); };
  const handleDescriptionSubmit = () => { onUpdate(task._id, { description: editDescription.trim() }); setIsEditingDescription(false); };
  const handleAddSubtaskSubmit = () => { if (newSubtaskTitle.trim()) { onUpdate(task._id, { subtasks: [...(task.subtasks || []), { id: Date.now().toString(), title: newSubtaskTitle.trim(), priority: null, dueDate: null, assignee: null, isCompleted: false }] }); setNewSubtaskTitle(''); setIsAddingSubtask(false); } };
  
  const isOverdue = task?.dueDate && new Date(task.dueDate) < new Date(new Date().setHours(0,0,0,0)) && task.status !== 'complete';
  const formatShortDate = (dateStr) => { if (!dateStr) return ''; const d = new Date(dateStr); return `${d.toLocaleString('default', { month: 'short' })} ${d.getDate()}`; };
  const isInteracting = isEditingTitle || isEditingDescription || isAddingSubtask;

  if (!task) return null; 

  const assigneeObj = typeof task.assignee === 'object' && task.assignee !== null 
    ? task.assignee 
    : MOCK_MEMBERS.find(m => m.id === task.assignee);

  return (
    <div 
      ref={popoverRef} draggable={!isInteracting}
      onDragStart={(e) => { if (isInteracting) { e.preventDefault(); return; } onDragStart(e, task); }}
      onDragEnter={(e) => { if (onDragEnterTask) onDragEnterTask(e, task); }}
      onDragOver={(e) => e.preventDefault()}
      className="bg-[#2b2b2e] border border-[#ffffff14] rounded-lg p-3 hover:bg-[#333336] transition-colors duration-200 cursor-grab active:cursor-grabbing group shadow-md relative"
    >
      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-20">
        <button onClick={(e) => togglePopover('menu', e)} className="p-1 text-[#9a9a9a] hover:text-[#ffffff] hover:bg-[#ffffff14] rounded"><MoreHorizontal size={16} /></button>
        {activePopover === 'menu' && (
          <div className="absolute top-8 right-0 w-48 bg-[#2b2b2e] border border-[#7B68EE] rounded-lg shadow-2xl py-1 z-50">
            <button onClick={() => { setIsEditingTitle(true); setActivePopover(null); }} className="w-full text-left px-3 py-2 text-sm text-[#ffffff] hover:bg-[#333336] flex items-center gap-2"><Edit2 size={14} className="text-[#9a9a9a]" /> Rename</button>
            <button onClick={() => { setIsEditingDescription(true); setActivePopover(null); }} className="w-full text-left px-3 py-2 text-sm text-[#ffffff] hover:bg-[#333336] flex items-center gap-2"><AlignLeft size={14} className="text-[#9a9a9a]" /> Add Description</button>
            <button onClick={() => { setIsAddingSubtask(true); setActivePopover(null); }} className="w-full text-left px-3 py-2 text-sm text-[#ffffff] hover:bg-[#333336] flex items-center gap-2"><ListTree size={14} className="text-[#9a9a9a]" /> Add Subtask</button>
            {task.status !== 'complete' && <button onClick={() => { onUpdate(task._id, { status: 'complete' }); setActivePopover(null); }} className="w-full text-left px-3 py-2 text-sm text-[#ffffff] hover:bg-[#333336] flex items-center gap-2"><CheckCircle size={14} className="text-[#4caf50]" /> Mark Complete</button>}
            <div className="h-px bg-[#ffffff14] my-1"></div>
            <button onClick={() => { onDelete(task._id); setActivePopover(null); }} className="w-full text-left px-3 py-2 text-sm text-[#f2453d] hover:bg-[#333336] flex items-center gap-2"><Trash2 size={14} /> Delete</button>
          </div>
        )}
      </div>

      {isEditingTitle ? <input autoFocus type="text" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} onBlur={handleRenameSubmit} onKeyDown={(e) => { if (e.key === 'Enter') handleRenameSubmit(); if (e.key === 'Escape') { setEditTitle(task.title); setIsEditingTitle(false); } }} className="w-full bg-[#191919] border border-[#7B68EE] text-[#ffffff] text-sm font-bold rounded p-1 mb-2 outline-none pr-6" /> : <h4 className="text-[#ffffff] text-sm font-bold mb-2 pr-6">{task.title || 'Untitled'}</h4>}

      {isEditingDescription ? (
        <div className="mb-3">
          <textarea autoFocus value={editDescription} onChange={(e) => setEditDescription(e.target.value)} placeholder="Add a detailed description..." className="w-full bg-[#191919] border border-[#7B68EE] text-[#ffffff] text-xs font-medium rounded p-2 outline-none min-h-[60px] resize-none" />
          <div className="flex justify-end gap-2 mt-1"><button onClick={() => { setEditDescription(task.description || ''); setIsEditingDescription(false); }} className="text-xs font-medium text-[#9a9a9a] hover:text-white">Cancel</button><button onClick={handleDescriptionSubmit} className="text-xs font-bold bg-[#7B68EE] hover:bg-[#6a5acd] text-white px-3 py-1 rounded">Save</button></div>
        </div>
      ) : task.description ? <div onClick={() => setIsEditingDescription(true)} className="text-xs text-[#9a9a9a] mb-3 p-2 bg-[#191919] rounded border border-transparent hover:border-[#ffffff14] cursor-text break-words">{task.description}</div> : null}

      {(task.subtasks || []).length > 0 && <div className="mb-3 flex flex-col gap-1 border-t border-[#ffffff0a] pt-2">{task.subtasks.map(st => <SubtaskRow key={st.id} subtask={st} onUpdate={(sid, u) => onUpdate(task._id, { subtasks: task.subtasks.map(s => s.id === sid ? {...s, ...u} : s) })} onDelete={(sid) => onUpdate(task._id, { subtasks: task.subtasks.filter(s => s.id !== sid) })} />)}</div>}

      {isAddingSubtask && <div className="mb-3 border-t border-[#ffffff0a] pt-2"><input autoFocus type="text" value={newSubtaskTitle} onChange={(e) => setNewSubtaskTitle(e.target.value)} placeholder="Subtask name..." onKeyDown={(e) => { if (e.key === 'Enter') handleAddSubtaskSubmit(); if (e.key === 'Escape') { setIsAddingSubtask(false); setNewSubtaskTitle(''); } }} className="w-full bg-[#191919] border border-[#7B68EE] text-[#ffffff] text-xs font-medium rounded p-1.5 outline-none" /></div>}
      
      <div className="flex items-center gap-2 relative mt-1">
        <div className="relative">
          <button onClick={(e) => togglePopover('priority', e)} className="w-7 h-7 rounded flex items-center justify-center hover:bg-[#ffffff14] transition-colors border border-transparent hover:border-[#ffffff14]">
            <Flag size={14} className={task.priority ? "fill-current" : ""} color={task.priority ? PRIORITY_COLORS[task.priority] : "#9a9a9a"} />
          </button>
          {activePopover === 'priority' && (
            <div className="absolute top-9 left-0 z-30 w-36 bg-[#2b2b2e] border border-[#7B68EE] rounded-lg shadow-2xl py-1">
              {Object.entries(PRIORITY_COLORS).map(([prio, color]) => <button key={prio} onClick={() => { onUpdate(task._id, { priority: prio }); setActivePopover(null); }} className="w-full text-left px-3 py-2 text-sm text-[#ffffff] hover:bg-[#333336] flex items-center gap-2 capitalize"><Flag size={14} fill={color} color={color} /> {prio}</button>)}
              <div className="h-px bg-[#ffffff14] my-1"></div>
              <button onClick={() => { onUpdate(task._id, { priority: null }); setActivePopover(null); }} className="w-full text-left px-3 py-2 text-sm text-[#9a9a9a] hover:bg-[#333336]">Clear</button>
            </div>
          )}
        </div>

        <div className="relative">
          <button onClick={(e) => togglePopover('date', e)} className={`flex items-center justify-center gap-1.5 px-2 h-7 rounded hover:bg-[#ffffff14] transition-colors border border-transparent hover:border-[#ffffff14] ${task.dueDate ? 'bg-[#191919] border-[#ffffff14]' : ''}`}>
            <Calendar size={14} className={isOverdue ? "text-[#f2453d]" : "text-[#9a9a9a]"} />{task.dueDate && <span className={`text-xs font-semibold ${isOverdue ? 'text-[#f2453d]' : 'text-[#9a9a9a]'}`}>{formatShortDate(task.dueDate)}</span>}
          </button>
          {activePopover === 'date' && <div className="absolute top-9 left-0 z-30"><CustomDatePicker selectedDate={task.dueDate} onSelect={(d) => { onUpdate(task._id, { dueDate: d }); setActivePopover(null); }} /></div>}
        </div>

        <div className="relative">
          <button onClick={(e) => togglePopover('assignee', e)} className="w-7 h-7 rounded-full flex items-center justify-center bg-[#191919] border border-[#ffffff14] hover:border-[#ffffff30] transition-colors">
            {assigneeObj ? (
              <span className="text-[11px] font-bold text-[#ffffff]" style={{ backgroundColor: assigneeObj.avatarColor || '#7B68EE', width: '100%', height: '100%', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {assigneeObj.name?.charAt(0).toUpperCase() || 'U'}
              </span>
            ) : <User size={14} className="text-[#9a9a9a]" />}
          </button>
          {activePopover === 'assignee' && (
            <div className="absolute top-9 left-0 z-30 w-44 bg-[#2b2b2e] border border-[#7B68EE] rounded-lg shadow-2xl py-1">
              <div className="px-3 py-1.5 text-xs text-[#9a9a9a] font-bold uppercase tracking-wider border-b border-[#ffffff14] mb-1">Assign To</div>
              {MOCK_MEMBERS.map(m => <button key={m.id} onClick={() => { onUpdate(task._id, { assignee: m.id }); setActivePopover(null); }} className="w-full text-left px-3 py-2 text-sm text-[#ffffff] hover:bg-[#333336] flex items-center gap-2"><div className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold" style={{ backgroundColor: m.avatarColor }}>{m.name.charAt(0)}</div><span className="font-medium">{m.name}</span></button>)}
              <div className="h-px bg-[#ffffff14] my-1"></div>
              <button onClick={() => { onUpdate(task._id, { assignee: null }); setActivePopover(null); }} className="w-full text-left px-3 py-2 text-sm text-[#9a9a9a] hover:bg-[#333336]">Unassign</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// 5. Column Component
const Column = ({ list, tasks, onUpdate, onDeleteTask, onDeleteList, onAddTask, onDragStart, onDragEnterTask, onDragOverColumn, onDrop }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);

  if (!list) return null; 

  const getColConfig = () => {
    const titleKey = (list.title || list.name || '').toLowerCase().replace(/\s+/g, '');
    return STATUS_CONFIG[titleKey] || DEFAULT_GROUP_CONFIG;
  };
  const config = getColConfig();

  const handleAddSubmit = () => { if (newTaskTitle.trim()) { onAddTask(list._id, newTaskTitle); setNewTaskTitle(''); setIsAdding(false); } };

  return (
    <div 
      className={`w-[250px] flex-shrink-0 flex flex-col transition-all duration-200 rounded-xl border border-[#ffffff08] bg-[rgba(255,255,255,0.02)] ${isDragOver ? 'border-[#7B68EE] shadow-[0_0_15px_rgba(123,104,238,0.3)]' : ''}`}
      style={{ backgroundColor: config.colBg }}
      onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={(e) => { e.preventDefault(); setIsDragOver(false); onDrop(list._id); }}
    >
      <div className="flex items-center justify-between p-3 group">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 px-2.5 py-1 rounded-md shadow-sm" style={{ backgroundColor: config.pillBg }}>
             {config.icon}
             <h3 className="text-[11px] font-bold uppercase tracking-wider" style={{ color: config.textColor }}>{list.title || list.name || 'List'}</h3>
          </div>
          <span className="text-xs font-bold text-[#9a9a9a] ml-1">{tasks.length}</span>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100">
           <button onClick={() => setIsAdding(true)} className="p-1 text-[#9a9a9a] hover:text-[#ffffff] rounded hover:bg-[#ffffff14]"><Plus size={14} /></button>
           <button onClick={() => onDeleteList(list._id)} className="p-1 text-[#9a9a9a] hover:text-[#f2453d] rounded hover:bg-[#ffffff14]"><Trash2 size={14} /></button>
        </div>
      </div>

      <div className="flex flex-col gap-2 min-h-[60px] flex-1 px-2 pb-2" onDragOver={(e) => { if (e.target === e.currentTarget && onDragOverColumn) onDragOverColumn(); }}>
        {tasks.length === 0 && !isAdding && !isDragOver && <div className="text-center p-4 border border-dashed border-[#ffffff14] rounded-lg text-xs font-medium text-[#9a9a9a] mt-2">No tasks yet</div>}
        {tasks.map(task => <TaskCard key={task._id || Math.random()} task={task} onUpdate={onUpdate} onDelete={onDeleteTask} onDragStart={onDragStart} onDragEnterTask={onDragEnterTask} />)}
        {isAdding ? (
          <div className="bg-[#2b2b2e] border border-[#7B68EE] rounded-lg p-2 mt-1">
            <input autoFocus type="text" placeholder="What needs to be done?" value={newTaskTitle} onChange={(e) => setNewTaskTitle(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') handleAddSubmit(); if (e.key === 'Escape') { setIsAdding(false); setNewTaskTitle(''); } }} className="w-full bg-transparent text-[#ffffff] text-sm font-medium outline-none" />
            <div className="flex justify-end gap-1 mt-2"><button onClick={() => setIsAdding(false)} className="p-1 text-[#9a9a9a] hover:text-[#ffffff]"><X size={14}/></button><button onClick={handleAddSubmit} className="p-1 text-[#ffffff] bg-[#7B68EE] rounded"><Check size={14}/></button></div>
          </div>
        ) : <button onClick={() => setIsAdding(true)} className="flex items-center gap-2 text-xs text-[#9a9a9a] hover:text-[#ffffff] p-2 mt-1 rounded-lg font-bold w-full hover:bg-[#ffffff08]"><Plus size={14} strokeWidth={2.5} /> Add Task</button>}
      </div>
    </div>
  );
};

// ------------------------------------------------------------------
// --- DASHBOARD VIEW ---
// ------------------------------------------------------------------
const Dashboard = ({ apiFetch, onOpenBoard }) => {
  const [boards, setBoards] = useState([]);
  const [isCreating, setIsCreating] = useState(false);
  const [newBoardName, setNewBoardName] = useState('');

  useEffect(() => {
    apiFetch('/boards')
      .then(res => res.json())
      .then(data => setBoards(Array.isArray(data) ? data : []))
      .catch(err => console.log('Failed to load boards'));
  }, [apiFetch]);

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if(!newBoardName.trim()) return;
    try {
      const res = await apiFetch('/boards', {
        method: 'POST',
        body: JSON.stringify({ name: newBoardName.trim(), title: newBoardName.trim() }) 
      });
      const data = await res.json();
      if(res.ok) {
        setBoards(prev => [...prev, data]);
        setNewBoardName('');
        setIsCreating(false);
        onOpenBoard(data._id);
        toast.success('Board created!');
      } else {
        toast.error(data.message || 'Failed to create board');
      }
    } catch (error) {
      toast.error('Network Error: Failed to create board');
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-black p-8 sm:p-12 relative z-0">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-extrabold text-white mb-2">Welcome to your Workspace</h1>
        <p className="text-[#9a9a9a] mb-10">Select a board to jump back in, or create a new one to start organizing.</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-gradient-to-br from-[#2a2444] to-[#191919] border border-[#ffffff14] rounded-2xl p-6 hover:border-[#7B68EE] hover:shadow-[0_15px_40px_rgba(123,104,238,0.25)] transform hover:-translate-y-3 transition-all duration-300 group cursor-default">
            <div className="w-12 h-12 bg-gradient-to-br from-[#7B68EE] to-[#9b8bf4] rounded-xl flex items-center justify-center mb-4 shadow-lg transform group-hover:scale-110 transition-all duration-300"><LayoutGrid size={24} className="text-white" /></div>
            <h3 className="text-lg font-bold text-white mb-2 group-hover:text-[#7B68EE] transition-colors">Groups</h3>
            <p className="text-[#b0b0b0] text-sm leading-relaxed">Customize your workflow stages. Move from "To Do" to "Done" effortlessly.</p>
          </div>
          <div className="bg-gradient-to-br from-[#1a2d45] to-[#191919] border border-[#ffffff14] rounded-2xl p-6 hover:border-[#4a9eff] hover:shadow-[0_15px_40px_rgba(74,158,255,0.25)] transform hover:-translate-y-3 transition-all duration-300 group cursor-default">
            <div className="w-12 h-12 bg-gradient-to-br from-[#4a9eff] to-[#7ab8ff] rounded-xl flex items-center justify-center mb-4 shadow-lg transform group-hover:scale-110 transition-all duration-300"><CheckSquare size={24} className="text-white" /></div>
            <h3 className="text-lg font-bold text-white mb-2 group-hover:text-[#4a9eff] transition-colors">Tasks</h3>
            <p className="text-[#b0b0b0] text-sm leading-relaxed">Create and assign action items. Track priorities, due dates, and owners.</p>
          </div>
          <div className="bg-gradient-to-br from-[#1b3320] to-[#191919] border border-[#ffffff14] rounded-2xl p-6 hover:border-[#4caf50] hover:shadow-[0_15px_40px_rgba(76,175,80,0.25)] transform hover:-translate-y-3 transition-all duration-300 group cursor-default">
            <div className="w-12 h-12 bg-gradient-to-br from-[#4caf50] to-[#7ed682] rounded-xl flex items-center justify-center mb-4 shadow-lg transform group-hover:scale-110 transition-all duration-300"><ListTree size={24} className="text-white" /></div>
            <h3 className="text-lg font-bold text-white mb-2 group-hover:text-[#4caf50] transition-colors">Sync</h3>
            <p className="text-[#b0b0b0] text-sm leading-relaxed">Real-time web socket collaboration lets your entire team move as one.</p>
          </div>
        </div>

        <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2"><FolderKanban size={20} className="text-[#7B68EE]"/> Your Boards</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          
          {isCreating ? (
             <div className="bg-[#191919] border border-[#7B68EE] rounded-xl p-4 flex flex-col justify-between h-36">
               <form onSubmit={handleCreateSubmit}>
                 <input autoFocus type="text" placeholder="Board name..." value={newBoardName} onChange={(e)=>setNewBoardName(e.target.value)} className="w-full bg-[#2b2b2e] text-white text-sm font-bold rounded-lg p-2 outline-none mb-3 border border-[#333]" />
                 <div className="flex gap-2">
                   <button type="button" onClick={() => setIsCreating(false)} className="flex-1 py-1.5 text-xs font-bold text-[#9a9a9a] hover:bg-[#333] rounded-lg">Cancel</button>
                   <button type="submit" className="flex-1 py-1.5 text-xs font-bold bg-[#7B68EE] text-white rounded-lg hover:bg-[#6a5acd]">Create</button>
                 </div>
               </form>
             </div>
          ) : (
            <button onClick={() => setIsCreating(true)} className="border-2 border-dashed border-[#ffffff14] rounded-xl flex flex-col items-center justify-center h-36 text-[#9a9a9a] hover:text-white hover:bg-[#ffffff08] hover:border-[#7B68EE] transition-all group">
              <div className="w-10 h-10 rounded-full bg-[#2b2b2e] flex items-center justify-center mb-2 group-hover:bg-[#7B68EE] group-hover:text-white transition-all"><Plus size={20} /></div>
              <span className="font-bold text-sm">Create new board</span>
            </button>
          )}

          {boards.map(board => (
            <div key={board._id} onClick={() => onOpenBoard(board._id)} className="bg-[#191919] border border-[#ffffff14] rounded-xl p-4 flex flex-col justify-between h-36 hover:border-[#ffffff40] cursor-pointer transition-colors relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#7B68EE] to-[#ff4a9eff] opacity-50 group-hover:opacity-100 transition-opacity"></div>
              <div><h3 className="text-white font-bold text-base truncate mb-1 mt-1">{board.name || board.title}</h3></div>
              <div className="text-[10px] font-bold text-[#9a9a9a] uppercase tracking-wider">Click to open</div>
            </div>
          ))}

        </div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------
// --- BOARD VIEW ---
// ------------------------------------------------------------------
const BoardView = ({ boardId, apiFetch }) => {
  const [board, setBoard] = useState(null);
  const [lists, setLists] = useState([]);
  const [tasks, setTasks] = useState([]);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAddingGroup, setIsAddingGroup] = useState(false);
  const [newGroupTitle, setNewGroupTitle] = useState('');
  
  const dragItem = useRef(null);
  const dragOverItem = useRef(null);
  const socketRef = useRef(null);

  const [isAssigneeDropdownOpen, setIsAssigneeDropdownOpen] = useState(false);
  const assigneeDropdownRef = useClickOutside(() => setIsAssigneeDropdownOpen(false));
  const [isAddTaskDropdownOpen, setIsAddTaskDropdownOpen] = useState(false);
  const addTaskDropdownRef = useClickOutside(() => setIsAddTaskDropdownOpen(false));

  useEffect(() => {
    apiFetch(`/boards/${boardId}`)
      .then(res => res.json())
      .then(data => setBoard(data)).catch(console.error);

    apiFetch(`/lists?boardId=${boardId}`)
      .then(res => res.json())
      .then(data => {
         if (Array.isArray(data)) {
            setLists(data.map(l => ({ ...l, _id: l._id || l.id, title: l.title || l.name })));
         }
      }).catch(console.error);

    apiFetch(`/cards?boardId=${boardId}`)
      .then(res => res.json())
      .then(data => {
         if (Array.isArray(data)) {
            setTasks(data.map(t => ({
                ...t, 
                _id: t._id || t.id, 
                title: t.title || t.name || t.text,
                listId: t.listId || t.columnId || t.status 
            })));
         }
      }).catch(console.error);

    socketRef.current = io(SOCKET_URL);
    socketRef.current.emit('joinBoard', boardId);

    socketRef.current.on('cardAdded', (data) => {
      const normalizedData = { ...data, _id: data._id || data.id, title: data.title || data.name || data.text, listId: data.listId || data.columnId || data.status };
      setTasks(prev => [...prev, normalizedData]);
    });
    
    socketRef.current.on('cardMoved', (data) => {
      const normalizedData = { ...data, _id: data._id || data.id, title: data.title || data.name || data.text, listId: data.listId || data.columnId || data.status };
      setTasks(prev => prev.map(t => t._id === normalizedData._id ? normalizedData : t));
    });

    socketRef.current.on('cardDeleted', (deletedCardId) => setTasks(prev => prev.filter(t => t._id !== deletedCardId)));

    return () => socketRef.current.disconnect();
  }, [boardId, apiFetch]);

  const handleAddTask = async (listId, title) => {
    const tempId = Date.now().toString();
    const newTask = { _id: tempId, title, listId, boardId, position: tasks.length + 1 };
    
    setTasks(prev => [...prev, newTask]); 

    try {
      const res = await apiFetch(`/cards`, {
        method: 'POST',
        body: JSON.stringify({
            title: title, name: title, text: title,
            listId: listId, columnId: listId, status: listId,
            boardId: boardId,
            position: tasks.length + 1, order: tasks.length + 1
        })
      });
      const data = await res.json();
      
      if (res.ok) {
        const normalizedData = { ...data, _id: data._id || data.id, title: data.title || data.name || data.text, listId: data.listId || data.columnId || data.status || listId };
        setTasks(prev => prev.map(t => t._id === tempId ? normalizedData : t));
        if (socketRef.current) socketRef.current.emit('cardAdded', normalizedData);
      } else {
        setTasks(prev => prev.filter(t => t._id !== tempId));
        toast.error(data.message || 'Validation failed. Could not add task.');
      }
    } catch (e) {
      setTasks(prev => prev.filter(t => t._id !== tempId));
      toast.error('Network Error. Could not add task.');
    }
  };

  const handleUpdateTask = async (taskId, updates) => {
    const originalTasks = [...tasks];
    setTasks(prev => prev.map(t => t._id === taskId ? { ...t, ...updates } : t));

    const backendUpdates = { ...updates };
    if (updates.listId) { backendUpdates.columnId = updates.listId; backendUpdates.status = updates.listId; }
    if (updates.title) { backendUpdates.name = updates.title; backendUpdates.text = updates.title; }
    if (updates.position) { backendUpdates.order = updates.position; }

    try {
      const res = await apiFetch(`/cards/${taskId}`, {
        method: 'PUT',
        body: JSON.stringify(backendUpdates)
      });
      const data = await res.json();
      
      if (res.ok) {
        const normalizedData = { ...data, _id: data._id || data.id, title: data.title || data.name || data.text || updates.title, listId: data.listId || data.columnId || data.status || updates.listId };
        if(socketRef.current) socketRef.current.emit('cardMoved', normalizedData);
      } else {
        setTasks(originalTasks);
        toast.error(data.message || 'Update failed');
      }
    } catch (e) {
      setTasks(originalTasks);
      toast.error('Update failed due to network error');
    }
  };

  const handleDeleteTask = async (taskId) => {
    setTasks(prev => prev.filter(t => t._id !== taskId));
    try {
      await apiFetch(`/cards/${taskId}`, { method: 'DELETE' });
      if(socketRef.current) socketRef.current.emit('cardDeleted', taskId);
    } catch (e) { toast.error('Failed to delete'); }
  };

  const handleAddGroupSubmit = async () => {
    if (!newGroupTitle.trim()) return;
    try {
      const res = await apiFetch(`/lists`, {
        method: 'POST',
        body: JSON.stringify({ title: newGroupTitle.trim(), name: newGroupTitle.trim(), boardId })
      });
      const data = await res.json();
      if(res.ok) {
        const normalizedData = { ...data, _id: data._id || data.id, title: data.title || data.name };
        setLists(prev => [...prev, normalizedData]);
        setNewGroupTitle('');
        setIsAddingGroup(false);
      } else {
        toast.error(data.message || 'Failed to create list');
      }
    } catch (e) { toast.error('Network error. Failed to create list'); }
  };

  const onDeleteList = async (listId) => {
    setLists(prev => prev.filter(l => l._id !== listId));
  };

  const onDragStart = (e, task) => { dragItem.current = task._id; e.dataTransfer.effectAllowed = "move"; setTimeout(() => { if (e.target) e.target.style.opacity = '0.5'; }, 0); };
  const onDragEnterTask = (e, task) => { dragOverItem.current = task._id; };
  const onDragOverColumn = () => { dragOverItem.current = null; };

  const onDrop = async (listId) => {
    if (!dragItem.current) return;
    
    let updatedTasks = [...tasks];
    const draggedIndex = updatedTasks.findIndex(t => t._id === dragItem.current);
    if (draggedIndex === -1) return;

    const draggedTask = { ...updatedTasks[draggedIndex], listId };
    updatedTasks.splice(draggedIndex, 1);

    let newPosition = 1;
    if (dragOverItem.current) {
      const targetIndex = updatedTasks.findIndex(t => t._id === dragOverItem.current);
      if (targetIndex !== -1 && updatedTasks[targetIndex].listId === listId) {
          const prevPos = targetIndex > 0 ? updatedTasks[targetIndex - 1].position || 0 : 0;
          const targetPos = updatedTasks[targetIndex].position || 1;
          newPosition = (prevPos + targetPos) / 2;
          draggedTask.position = newPosition;
          updatedTasks.splice(targetIndex, 0, draggedTask);
      }
    } else {
      const listTasks = updatedTasks.filter(t => t.listId === listId);
      const lastPos = listTasks.length > 0 ? listTasks[listTasks.length - 1].position : 0;
      newPosition = lastPos + 1;
      draggedTask.position = newPosition;
      updatedTasks.push(draggedTask);
    }

    setTasks(updatedTasks);
    handleUpdateTask(draggedTask._id, { listId, position: newPosition });

    dragItem.current = null;
    dragOverItem.current = null;
    document.querySelectorAll('[draggable]').forEach(el => el.style.opacity = '1');
  };

  const filteredTasks = tasks.filter(t => {
    if (!t || !t.title) return false; 
    const s = searchQuery.toLowerCase();
    const titleStr = t.title || '';
    const assigneeStr = t.assignee?.name || '';
    return titleStr.toLowerCase().includes(s) || assigneeStr.toLowerCase().includes(s);
  });

  filteredTasks.sort((a, b) => (a.position || 0) - (b.position || 0));

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-black relative">
      <div className="h-14 border-b border-[rgba(255,255,255,0.08)] flex items-center justify-between px-4 sm:px-6 bg-black flex-shrink-0 w-full z-0">
        <div className="flex items-center gap-3"><div className="text-white font-bold text-sm bg-[#ffffff14] px-3 py-1.5 rounded-lg border border-[#ffffff14]">{board?.name || board?.title || 'Board View'}</div></div>
        <div className="flex items-center gap-2">
          
          <div className="relative hidden sm:block" ref={assigneeDropdownRef}>
            <button onClick={() => setIsAssigneeDropdownOpen(!isAssigneeDropdownOpen)} className="flex items-center gap-1.5 px-3 py-1.5 text-[#9a9a9a] border border-[#ffffff20] rounded-lg hover:bg-[#ffffff0a] transition-colors text-xs font-bold"><Users size={14} /> Assignee</button>
            {isAssigneeDropdownOpen && (
              <div className="absolute top-10 right-0 z-50 w-48 bg-[#2b2b2e] border border-[#ffffff14] rounded-lg shadow-2xl py-1">
                <div className="px-3 py-2 text-xs text-[#9a9a9a] font-bold uppercase tracking-wider border-b border-[#ffffff14] mb-1">Board Members</div>
                {MOCK_MEMBERS.map(m => <div key={m.id} className="w-full text-left px-3 py-2 text-sm text-[#ffffff] flex items-center gap-2 hover:bg-[#333336]"><div className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold" style={{ backgroundColor: m.avatarColor }}>{m.name.charAt(0)}</div><span>{m.name}</span></div>)}
              </div>
            )}
          </div>
          
          {isSearchOpen ? (
            <div className="flex items-center bg-[#2b2b2e] border border-[#ffffff20] rounded-lg px-2.5 py-1.5 w-48 shadow-sm">
              <Search size={14} className="text-[#9a9a9a] mr-2 flex-shrink-0" />
              <input autoFocus type="text" placeholder="Search tasks..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="bg-transparent text-[#ffffff] text-xs font-bold outline-none w-full placeholder-[#9a9a9a]"/>
              <button onClick={() => { setIsSearchOpen(false); setSearchQuery(''); }} className="text-[#9a9a9a] hover:text-[#ffffff] ml-1"><X size={14} /></button>
            </div>
          ) : <button onClick={() => setIsSearchOpen(true)} className="p-1.5 text-[#9a9a9a] border border-[#ffffff20] rounded-lg hover:bg-[#ffffff0a]"><Search size={16} /></button>}

          <div className="relative flex items-center shadow-sm ml-1" ref={addTaskDropdownRef}>
            <button className="bg-white text-black px-4 py-1.5 text-xs font-bold rounded-l-lg hover:bg-gray-200">Add Task</button>
            <button onClick={() => setIsAddTaskDropdownOpen(!isAddTaskDropdownOpen)} className="bg-white text-black px-2 py-1.5 text-xs font-bold rounded-r-lg border-l border-gray-300 hover:bg-gray-200"><ChevronDown size={14} /></button>
            {isAddTaskDropdownOpen && (
              <div className="absolute top-10 right-0 z-50 w-52 bg-[#2b2b2e] border border-[#ffffff14] rounded-lg shadow-2xl py-2">
                <button className="w-full text-left px-4 py-2 text-sm text-[#ffffff] hover:bg-[#333336] flex items-center gap-3"><CheckSquare size={16} className="text-[#9a9a9a]" /> New Task</button>
                <button className="w-full text-left px-4 py-2 text-sm text-[#ffffff] hover:bg-[#333336] flex items-center gap-3"><FileText size={16} className="text-[#9a9a9a]" /> New Document</button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex-1 w-full overflow-x-auto overflow-y-auto p-4 sm:p-6 relative z-0">
        <div className="flex gap-4 sm:gap-6 h-full items-start w-max min-w-full">
          {lists.map(list => (
            list ? <Column key={list._id || Math.random()} list={list} tasks={filteredTasks.filter(t => t.listId === list._id)} onUpdate={handleUpdateTask} onDeleteTask={handleDeleteTask} onDeleteList={onDeleteList} onAddTask={handleAddTask} onDragStart={onDragStart} onDragEnterTask={onDragEnterTask} onDragOverColumn={onDragOverColumn} onDrop={onDrop} /> : null
          ))}
          <div className="w-[250px] flex-shrink-0">
            {isAddingGroup ? (
              <div className="bg-[#2b2b2e] border border-[#7B68EE] rounded-xl p-2 shadow-lg">
                <input autoFocus type="text" placeholder="New group name..." value={newGroupTitle} onChange={(e) => setNewGroupTitle(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') handleAddGroupSubmit(); if (e.key === 'Escape') { setIsAddingGroup(false); setNewGroupTitle(''); } }} className="w-full bg-transparent text-[#ffffff] text-sm font-bold outline-none placeholder-[#9a9a9a]" />
                <div className="flex justify-end gap-1 mt-2"><button onClick={() => { setIsAddingGroup(false); setNewGroupTitle(''); }} className="p-1 text-[#9a9a9a] hover:text-[#ffffff]"><X size={16}/></button><button onClick={handleAddGroupSubmit} className="p-1 text-[#ffffff] bg-[#7B68EE] rounded"><Check size={16}/></button></div>
              </div>
            ) : <button onClick={() => setIsAddingGroup(true)} className="flex items-center gap-2 text-sm text-[#9a9a9a] hover:text-[#ffffff] font-bold w-full p-2 hover:bg-[rgba(255,255,255,0.04)] rounded-xl border border-dashed border-[#ffffff14]"><Plus size={16} strokeWidth={2.5} /> Add group</button>}
          </div>
        </div>
      </div>
    </div>
  );
};

// MAIN APP ROOT
export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [activeBoardId, setActiveBoardId] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  
  // NEW: State to track if the email exists during typing
  const [emailStatus, setEmailStatus] = useState('idle'); // 'idle', 'checking', 'valid', 'invalid'

  useEffect(() => {
    if (!document.getElementById('tailwind-cdn')) {
      const script = document.createElement('script'); script.id = 'tailwind-cdn'; script.src = 'https://cdn.tailwindcss.com'; document.head.appendChild(script);
    }
    if (!document.getElementById('vite-reset')) {
      const style = document.createElement('style'); style.id = 'vite-reset';
      style.innerHTML = `:root, html, body, #root { margin: 0 !important; padding: 0 !important; max-width: none !important; width: 100vw !important; min-height: 100vh !important; box-sizing: border-box !important; } #root { display: flex !important; text-align: left !important; }`;
      document.head.appendChild(style);
    }
  }, []);

  const handleLogout = useCallback(() => { 
    localStorage.removeItem('token'); 
    setToken(null); 
    setActiveBoardId(null); 
    fetch(`${API_URL}/auth/logout`, { method: 'POST', credentials: 'include' }).catch(console.error);
  }, []);

  const apiFetch = useCallback(async (endpoint, options = {}) => {
    let currentToken = localStorage.getItem('token');
    const headers = { 'Content-Type': 'application/json', ...options.headers };
    if (currentToken) headers['Authorization'] = `Bearer ${currentToken}`;

    let res = await fetch(`${API_URL}${endpoint}`, { ...options, headers });
    
    if (res.status === 401 || res.status === 403) {
      try {
        const refreshRes = await fetch(`${API_URL}/auth/refresh`, { method: 'POST', credentials: 'include' });
        if (refreshRes.ok) {
          const data = await refreshRes.json();
          localStorage.setItem('token', data.token);
          setToken(data.token);
          
          headers['Authorization'] = `Bearer ${data.token}`;
          res = await fetch(`${API_URL}${endpoint}`, { ...options, headers });
        } else {
          handleLogout(); 
        }
      } catch (err) {
        handleLogout();
      }
    }
    return res;
  }, [handleLogout]);

  // NEW: The "Debounced" Real-Time Email Checker with FOOLPROOF Error Handling
  useEffect(() => {
    const checkEmail = async () => {
      // We removed the '@' requirement! Now it checks as soon as you type 3 letters.
      if (!inviteEmail || inviteEmail.length < 3) {
        setEmailStatus('idle');
        return;
      }
      
      setEmailStatus('checking');
      
      try {
        const res = await fetch(`${API_URL}/auth/check-email`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: inviteEmail })
        });
        
        // If the backend isn't restarted, it will return a 404 error. Show the cross!
        if (!res.ok) {
          console.error("Backend returned an error. Did you restart node server.js?");
          setEmailStatus('invalid');
          return;
        }

        const data = await res.json();
        
        if (data.exists) {
          setEmailStatus('valid');
        } else {
          setEmailStatus('invalid');
        }
      } catch (err) {
        console.error("Network or parsing error. The backend crashed or isn't running:", err);
        setEmailStatus('invalid'); // Show the red cross if the server fails
      }
    };

    // Wait 500ms after the user stops typing
    const timeoutId = setTimeout(checkEmail, 500);
    return () => clearTimeout(timeoutId);
  }, [inviteEmail]);

  const handleAuthDatabase = async (endpoint, payload) => {
    try {
      const res = await fetch(`${API_URL}/auth/${endpoint}`, { 
        method: 'POST', 
        headers: { 'Content-Type': 'application/json' }, 
        body: JSON.stringify(payload),
        credentials: 'include' 
      });
      const data = await res.json();
      if (res.ok) {
        if (data.token) {
          localStorage.setItem('token', data.token); 
          setToken(data.token);
        }
        toast.success(endpoint === 'login' ? 'Logged in successfully!' : 'Account created!');
      } else toast.error(data.message || 'Authentication failed');
    } catch (err) { toast.error('Network error. Is your server running?'); }
  };
  
  const handleInviteSubmit = async (e) => {
    e.preventDefault();
    if (!inviteEmail.trim() || emailStatus !== 'valid') return;

    if (!activeBoardId) {
      toast.error('Please select a board from the Dashboard first to invite someone to it!', { style: { background: '#f2453d', color: '#fff' }});
      return;
    }

    try {
      const res = await apiFetch(`/boards/${activeBoardId}/invite`, {
        method: 'POST',
        body: JSON.stringify({ email: inviteEmail.trim() })
      });
      const data = await res.json();
      
      if (res.ok) {
        toast.success(`Successfully invited ${inviteEmail}!`);
        setInviteEmail('');
        setEmailStatus('idle');
        setIsInviteModalOpen(false);
      } else toast.error(data.message || 'Failed to invite user');
    } catch (err) { toast.error('Network error. Could not send invite.'); }
  };

  const closeInviteModal = () => {
    setIsInviteModalOpen(false);
    setInviteEmail('');
    setEmailStatus('idle');
  };

  if (!token) return <><Toaster position="bottom-right" /><LoginPage onAuth={handleAuthDatabase} /></>;

  return (
    <div className="flex h-screen w-screen bg-black text-[#ffffff] selection:bg-[#7B68EE] selection:text-white overflow-hidden font-sans">
      <Toaster position="bottom-right" />

      {/* COLLAPSIBLE SIDEBAR */}
      <div className={`${isSidebarOpen ? 'w-60' : 'w-0'} transition-all duration-300 ease-in-out bg-[#191919] border-r border-[#ffffff08] flex flex-col overflow-hidden flex-shrink-0 z-20 relative`}>
        <div className="h-16 flex items-center justify-between px-4 border-b border-[#ffffff08] flex-shrink-0 whitespace-nowrap">
          <div className="flex items-center gap-2"><div className="w-6 h-6 rounded bg-gradient-to-tr from-[#7B68EE] to-[#ff4a9eff] flex items-center justify-center text-white font-bold text-xs">C</div><span className="font-bold text-sm text-white">Workspace</span></div>
          <button onClick={() => setIsSidebarOpen(false)} className="text-[#9a9a9a] hover:text-white p-1 rounded hover:bg-[#ffffff14]"><Menu size={16} /></button>
        </div>
        <div className="p-3 flex flex-col gap-1 flex-1 overflow-y-auto">
          <button onClick={() => setActiveBoardId(null)} className={`flex items-center gap-3 px-3 py-2 text-sm font-bold rounded-lg transition-colors w-full text-left whitespace-nowrap ${activeBoardId === null ? 'bg-[#7B68EE] text-white' : 'text-[#9a9a9a] hover:text-white hover:bg-[#ffffff14]'}`}>
             <Home size={16} /> Dashboard
          </button>
        </div>
      </div>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden relative z-0">
        
        {/* INVITE MODAL OVERLAY */}
        {isInviteModalOpen && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
            <div className="bg-[#191919] border border-[#333] rounded-xl w-full max-w-md p-6 shadow-2xl animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-white">Invite to Workspace</h3>
                <button onClick={closeInviteModal} className="text-[#9a9a9a] hover:text-white"><X size={20} /></button>
              </div>
              <p className="text-sm text-[#9a9a9a] mb-6">Enter an email address to invite your team members to collaborate.</p>
              
              <form onSubmit={handleInviteSubmit} className="flex flex-col gap-4">
                <div className="relative w-full">
                  <input 
                    autoFocus 
                    type="email" 
                    placeholder="Email address" 
                    value={inviteEmail} 
                    onChange={(e) => setInviteEmail(e.target.value)} 
                    required 
                    className={`w-full px-4 py-2.5 bg-[#2b2b2e] rounded-lg border outline-none text-sm text-white pr-10 transition-colors ${
                      emailStatus === 'valid' ? 'border-[#4caf50]' : 
                      emailStatus === 'invalid' ? 'border-[#f2453d]' : 
                      'border-[#333] focus:border-[#7B68EE]'
                    }`} 
                  />
                  
                  {/* DYNAMIC ICONS */}
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center justify-center">
                    {emailStatus === 'checking' && <span className="text-[#9a9a9a] text-[10px] uppercase font-bold tracking-wider animate-pulse">Wait...</span>}
                    {emailStatus === 'valid' && <CheckCircle size={18} className="text-[#4caf50]" />}
                    {emailStatus === 'invalid' && <X size={18} className="text-[#f2453d]" />}
                  </div>
                </div>

                {/* HELPER MESSAGE */}
                {emailStatus === 'invalid' && (
                  <p className="text-xs text-[#f2453d] font-medium -mt-2 ml-1">
                    This user does not exist in the database.
                  </p>
                )}

                <div className="flex justify-end gap-2 mt-2">
                  <button type="button" onClick={closeInviteModal} className="px-4 py-2 text-sm font-bold text-[#9a9a9a] hover:text-white">Cancel</button>
                  <button 
                    type="submit" 
                    disabled={emailStatus !== 'valid'} 
                    className={`px-4 py-2 text-sm font-bold rounded-lg flex items-center gap-2 transition-colors ${
                      emailStatus === 'valid' 
                      ? 'bg-[#7B68EE] hover:bg-[#6a5acd] text-white' 
                      : 'bg-[#333] text-[#9a9a9a] cursor-not-allowed'
                    }`}
                  >
                    <UserPlus size={16} /> Send Invite
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* GLOBAL TOP NAV */}
        <div className="h-16 border-b border-[rgba(255,255,255,0.08)] flex items-center justify-between px-4 sm:px-6 bg-[#191919] flex-shrink-0 shadow-sm w-full z-10">
          <div className="flex items-center gap-3">
            {!isSidebarOpen && <button onClick={() => setIsSidebarOpen(true)} className="text-[#9a9a9a] hover:text-white p-1.5 rounded hover:bg-[#ffffff14] mr-1"><Menu size={18} /></button>}
            <div className="font-extrabold text-sm tracking-wide bg-gradient-to-r from-[#7B68EE] to-[#4a9eff] bg-clip-text text-transparent flex items-center gap-2">
              <Zap size={16} className="text-[#7B68EE]"/> KanbanFlow
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button onClick={() => setIsInviteModalOpen(true)} className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-white bg-[#ffffff14] border border-[#ffffff20] rounded-lg hover:bg-[#ffffff25] text-xs font-bold"><UserPlus size={14} /> Invite</button>
            <div className="w-px h-5 bg-[#ffffff20] mx-2"></div>
            <button onClick={handleLogout} className="p-1.5 text-[#9a9a9a] hover:text-[#f2453d] transition-colors" title="Logout"><LogOut size={16} /></button>
          </div>
        </div>

        {/* VIEW ROUTING */}
        {activeBoardId === null ? (
           <Dashboard apiFetch={apiFetch} onOpenBoard={setActiveBoardId} />
        ) : (
           <BoardView boardId={activeBoardId} apiFetch={apiFetch} />
        )}
      </div>
    </div>
  );
}