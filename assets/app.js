"use strict";
const KEY="taskflow.tasks.v1";
const form=document.querySelector("#task-form"),input=document.querySelector("#task-input");
const list=document.querySelector("#task-list"),remaining=document.querySelector("#remaining");
const empty=document.querySelector("#empty"),emptyTitle=document.querySelector("#empty-title"),emptyCopy=document.querySelector("#empty-copy");
const status=document.querySelector("#status"),filters=document.querySelector(".filters"),clearBtn=document.querySelector("#clear-completed");
let tasks=loadTasks(),filter="all";

function loadTasks(){try{const value=JSON.parse(localStorage.getItem(KEY)||"[]");return Array.isArray(value)?value.filter(t=>t&&typeof t.id==="string"&&typeof t.text==="string"&&typeof t.completed==="boolean"):[]}catch{return[]}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(tasks))}catch{say("Unable to save tasks. Check browser storage settings.")}}
function say(message){status.textContent="";setTimeout(()=>status.textContent=message,15)}
function shown(){return filter==="active"?tasks.filter(t=>!t.completed):filter==="completed"?tasks.filter(t=>t.completed):tasks}

function makeRow(task){
 const li=document.createElement("li");li.className="task"+(task.completed?" done":"");li.dataset.id=task.id;
 const check=document.createElement("input");check.type="checkbox";check.checked=task.completed;check.dataset.action="toggle";check.setAttribute("aria-label",`Mark ${task.text} ${task.completed?"active":"completed"}`);
 const text=document.createElement("span");text.className="task-text";text.textContent=task.text;
 const actions=document.createElement("div");actions.className="task-actions";
 const edit=document.createElement("button");edit.type="button";edit.className="icon";edit.dataset.action="edit";edit.textContent="✎";edit.title="Edit";edit.setAttribute("aria-label",`Edit ${task.text}`);
 const del=document.createElement("button");del.type="button";del.className="icon delete";del.dataset.action="delete";del.textContent="×";del.title="Delete";del.setAttribute("aria-label",`Delete ${task.text}`);
 actions.append(edit,del);li.append(check,text,actions);return li;
}
function render(){
 const current=shown(),fragment=document.createDocumentFragment();current.forEach(t=>fragment.append(makeRow(t)));list.replaceChildren(fragment);
 remaining.textContent=tasks.filter(t=>!t.completed).length;empty.hidden=current.length>0;
 if(!tasks.length){emptyTitle.textContent="Your list is clear.";emptyCopy.textContent="Add a task above to get started."}
 else if(!current.length&&filter==="active"){emptyTitle.textContent="All caught up!";emptyCopy.textContent="There are no active tasks."}
 else if(!current.length){emptyTitle.textContent="Nothing completed yet.";emptyCopy.textContent="Completed tasks will appear here."}
 filters.querySelectorAll("[data-filter]").forEach(b=>{const active=b.dataset.filter===filter;b.classList.toggle("selected",active);b.setAttribute("aria-pressed",String(active))});
 clearBtn.disabled=!tasks.some(t=>t.completed);clearBtn.style.opacity=clearBtn.disabled?".45":"1";
}
function addTask(text){tasks.unshift({id:globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random()}`,text,completed:false});save();render();say("Task added.")}
form.addEventListener("submit",e=>{e.preventDefault();const text=input.value.trim();if(!text){say("Please enter a task.");input.focus();return}addTask(text.slice(0,120));form.reset();input.focus()});

// Delegated click listener handles edit and delete for dynamically created rows.
list.addEventListener("click",e=>{
 const button=e.target.closest("button[data-action]");if(!button)return;
 const row=button.closest(".task");if(!row)return;const id=row.dataset.id;
 if(button.dataset.action==="edit"){
  const task=tasks.find(t=>t.id===id);if(!task)return;
  const value=prompt("Edit your task:",task.text);if(value===null)return;
  const text=value.trim();if(!text){say("Task cannot be empty.");return}
  task.text=text.slice(0,120);save();render();say("Task updated.");
 }else if(button.dataset.action==="delete"){
  const task=tasks.find(t=>t.id===id);tasks=tasks.filter(t=>t.id!==id);save();render();say(task?`Deleted: ${task.text}`:"Task deleted.");
 }
});
// Delegated change listener handles completion toggles.
list.addEventListener("change",e=>{
 if(!e.target.matches('input[data-action="toggle"]'))return;
 const row=e.target.closest(".task"),task=tasks.find(t=>t.id===row?.dataset.id);if(!task)return;
 task.completed=e.target.checked;save();render();say(task.completed?"Task completed.":"Task marked active.");
});
filters.addEventListener("click",e=>{const button=e.target.closest("[data-filter]");if(!button)return;filter=button.dataset.filter;render()});
clearBtn.addEventListener("click",()=>{const count=tasks.filter(t=>t.completed).length;if(!count)return;tasks=tasks.filter(t=>!t.completed);save();render();say(`Cleared ${count} completed task${count===1?"":"s"}.`)});
render();
