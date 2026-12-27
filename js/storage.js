const STORAGE_KEY = 'diacontrol_data_v1';

const defaultData = {
  tasks: [],
  habits: [
    { id: 1, name: 'Tomar 2L de agua', streak: 0, doneToday: false },
    { id: 2, name: 'Leer 15 minutos', streak: 0, doneToday: false }
  ],
  expenses: []
};

function loadData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : structuredClone(defaultData);
}

function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}