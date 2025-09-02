import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, onSnapshot, doc, addDoc, updateDoc, deleteDoc, setLogLevel } from 'firebase/firestore';

// --- Ícones ---
const ChevronLeftIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
  </svg>
);

const ChevronRightIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
  </svg>
);

const CloseIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
  </svg>
);

// --- Modal ---
const AppointmentModal = ({ isOpen, onClose, appointment, onSave, onDelete }) => {
  const [formData, setFormData] = useState({});

  useEffect(() => {
    setFormData(appointment || { nome: '', empresa: '', setor: '', pedido: '', data: '', hora: '', detalhes: '' });
  }, [appointment]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  const handleDelete = () => {
    if (formData.id) onDelete(formData.id);
  };

  const isNew = !formData.id;

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4"
      onClick={onClose} // fecha ao clicar no fundo
    >
      <div 
        className="bg-white rounded-lg shadow-2xl w-full max-w-md transform transition-all animate-fade-in-up"
        onClick={(e) => e.stopPropagation()} // impede fechamento ao clicar dentro
      >
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-gray-800">{isNew ? 'Novo Pedido' : 'Editar Pedido'}</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <CloseIcon />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div>
                <label htmlFor="nome" className="block text-sm font-medium text-gray-700">Nome</label>
                <input type="text" id="nome" value={formData.nome || ''} onChange={handleChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500" />
              </div>

              <div>
                <label htmlFor="empresa" className="block text-sm font-medium text-gray-700">Empresa</label>
                <input type="text" id="empresa" value={formData.empresa || ''} onChange={handleChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500" />
              </div>

              <div>
                <label htmlFor="setor" className="block text-sm font-medium text-gray-700">Setor</label>
                <input type="text" id="setor" value={formData.setor || ''} onChange={handleChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500" />
              </div>

              <div>
                <label htmlFor="pedido" className="block text-sm font-medium text-gray-700">Pedido</label>
                <textarea id="pedido" rows="3" value={formData.pedido || ''} onChange={handleChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"></textarea>
              </div>

              <div>
                <label htmlFor="detalhes" className="block text-sm font-medium text-gray-700">Detalhes</label>
                <textarea id="detalhes" rows="2" value={formData.detalhes || ''} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"></textarea>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="data" className="block text-sm font-medium text-gray-700">Data</label>
                  <input type="date" id="data" value={formData.data || ''} onChange={handleChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500" />
                </div>
                <div>
                  <label htmlFor="hora" className="block text-sm font-medium text-gray-700">Hora</label>
                  <input type="time" id="hora" step="900" value={formData.hora || ''} onChange={handleChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500" />
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-between items-center">
              {!isNew ? (
                <button type="button" onClick={handleDelete} className="px-4 py-2 bg-red-600 text-white font-semibold rounded-lg shadow-md hover:bg-red-700 transition">Excluir</button>
              ) : <div></div>}

              <div className="flex gap-2">
                <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 transition">Cancelar</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition">Salvar</button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

// --- App Principal ---
export default function App() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [appointments, setAppointments] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [firebaseServices, setFirebaseServices] = useState(null);
  const [userId, setUserId] = useState(null);

  // --- Firebase ---
  useEffect(() => {
    const firebaseConfig = typeof __firebase_config !== 'undefined'
      ? JSON.parse(__firebase_config)
      : { apiKey: "dummy", authDomain: "dummy.firebaseapp.com", projectId: "dummy-project" };
    const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app';

    const app = initializeApp(firebaseConfig);
    const auth = getAuth(app);
    const db = getFirestore(app);
    setLogLevel('debug');

    const collectionPath = `/artifacts/${appId}/public/data/appointments`;
    const appointmentsCollection = collection(db, collectionPath);

    setFirebaseServices({ auth, db, appointmentsCollection });

    const unsubscribeAuth = onAuthStateChanged(auth, user => {
      if (user) setUserId(user.uid);
      else setUserId(null);
    });

    const authenticate = async () => {
      try {
        const token = typeof __initial_auth_token !== 'undefined' ? __initial_auth_token : null;
        if (token) await signInWithCustomToken(auth, token);
        else await signInAnonymously(auth);
      } catch (error) {
        console.error("Falha na autenticação:", error);
      }
    };
    authenticate();

    return () => unsubscribeAuth();
  }, []);

  // --- Sincronização Firestore ---
  useEffect(() => {
    if (firebaseServices && userId) {
      const unsubscribeFirestore = onSnapshot(firebaseServices.appointmentsCollection, (snapshot) => {
        const appts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setAppointments(appts);
      }, (error) => console.error("Erro Firestore:", error));
      return () => unsubscribeFirestore();
    }
  }, [firebaseServices, userId]);

  // --- Datas e horários ---
  const startOfWeek = useMemo(() => {
    const d = new Date(currentDate);
    const diff = d.getDate() - d.getDay();
    return new Date(d.setDate(diff));
  }, [currentDate]);

  const daysOfWeek = useMemo(() => Array.from({ length: 7 }).map((_, i) => {
    const date = new Date(startOfWeek);
    date.setDate(date.getDate() + i);
    return date;
  }), [startOfWeek]);

  const hours = Array.from({ length: 14 }, (_, i) => `${(i + 7).toString().padStart(2, '0')}:00`);
  const formatDate = date => date.toISOString().split('T')[0];
  const today = formatDate(new Date());

  // --- Handlers ---
  const handlePrevWeek = () => setCurrentDate(d => new Date(d.setDate(d.getDate() - 7)));
  const handleNextWeek = () => setCurrentDate(d => new Date(d.setDate(d.getDate() + 7)));
  const handleToday = () => setCurrentDate(new Date());

  const openNewModal = (date, time) => {
    setSelectedAppointment({ nome: '', empresa: '', setor: '', pedido: '', detalhes: '', data: formatDate(date), hora: time });
    setIsModalOpen(true);
  };

  const openEditModal = (appointment) => {
    setSelectedAppointment(appointment);
    setIsModalOpen(true);
  };

  const handleSave = async (appointmentData) => {
    if (!firebaseServices || !userId) return;

    const { id, ...dataToSave } = appointmentData;
    dataToSave.authorId = userId;

    try {
      if (id) await updateDoc(doc(firebaseServices.db, firebaseServices.appointmentsCollection.path, id), dataToSave);
      else await addDoc(firebaseServices.appointmentsCollection, dataToSave);

      setIsModalOpen(false);
      setSelectedAppointment(null);
    } catch (error) {
      console.error("Erro ao salvar agendamento:", error);
    }
  };

  const handleDelete = async (id) => {
    if (!firebaseServices) return;
    try {
      await deleteDoc(doc(firebaseServices.db, firebaseServices.appointmentsCollection.path, id));
      setIsModalOpen(false);
      setSelectedAppointment(null);
    } catch (error) {
      console.error("Erro ao excluir agendamento:", error);
    }
  };

  return (
    <>
      <style>{`
        .animate-fade-in-up { 
          animation: fade-in-up 0.3s ease-out forwards; 
        }
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(20px) scale(0.95); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>

      <AppointmentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        appointment={selectedAppointment}
        onSave={handleSave}
        onDelete={handleDelete}
      />

      <div className="bg-gray-100 min-h-screen font-sans text-gray-800 p-4">
        {/* Cabeçalho */}
        <header className="flex items-center justify-between mb-4 pb-2 border-b border-gray-300">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold text-gray-600 hidden md:block">Calendário</h1>
            <button onClick={handleToday} className="px-4 py-2 border border-gray-300 rounded-md bg-white text-sm font-semibold hover:bg-gray-50 transition">Hoje</button>
            <div className="flex items-center gap-2">
              <button onClick={handlePrevWeek} className="p-2 rounded-full hover:bg-gray-200 transition"><ChevronLeftIcon /></button>
              <button onClick={handleNextWeek} className="p-2 rounded-full hover:bg-gray-200 transition"><ChevronRightIcon /></button>
            </div>
            <h2 className="text-xl font-semibold text-gray-500 w-48 text-center">{startOfWeek.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</h2>
          </div>
          <div className="text-xs text-gray-500 font-mono text-right">
            Seu ID: <br /> <span className="font-semibold">{userId || 'Conectando...'}</span>
          </div>
        </header>

        {/* Grid do Calendário */}
        <main className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <div className="grid min-w-[1200px]" style={{ gridTemplateColumns: 'auto repeat(7, 1fr)' }}>
              <div className="sticky top-0 z-10 bg-white border-b border-r border-gray-200"></div>

              {daysOfWeek.map(day => (
                <div key={day.toISOString()} className="sticky top-0 z-10 p-2 text-center bg-white border-b border-gray-200">
                  <p className="text-xs font-semibold text-gray-500 uppercase">{day.toLocaleDateString('pt-BR', { weekday: 'short' })}</p>
                  <p className={`text-2xl font-bold mt-1 ${formatDate(day) === today ? 'bg-blue-500 text-white rounded-full h-8 w-8 flex items-center justify-center mx-auto' : 'text-gray-700'}`}>{day.getDate()}</p>
                </div>
              ))}

              {hours.map(hour => (
                <React.Fragment key={hour}>
                  <div className="flex items-center justify-center border-r border-t border-gray-200">
                    <span className="text-xs text-gray-500 -mt-10">{hour}</span>
                  </div>

                  {daysOfWeek.map(day => (
                    <div 
                      key={day.toISOString()}
                      className="h-20 border-t border-r border-gray-200 p-1 hover:bg-blue-50 transition cursor-pointer"
                      onClick={() => openNewModal(day, hour)}
                    >
                      {appointments
                        .filter(a => a.data === formatDate(day) && a.hora.startsWith(hour.slice(0, 2)))
                        .map(appt => (
                          <div
                            key={appt.id}
                            onClick={(e) => { e.stopPropagation(); openEditModal(appt); }}
                            className="bg-blue-100 border border-blue-300 rounded-md p-1.5 text-xs mb-1 cursor-pointer hover:shadow-lg transition-shadow"
                          >
                            <div className="flex justify-between items-start">
                              <p className="font-bold text-blue-800 truncate pr-2">{appt.nome}</p>
                              <p className="text-blue-700 font-semibold flex-shrink-0">{appt.hora}</p>
                            </div>
                            <p className="text-gray-700 truncate mt-0.5">{appt.pedido}</p>
                            <p className="text-gray-600 italic truncate mt-0.5">{appt.detalhes}</p>
                          </div>
                        ))
                      }
                    </div>
                  ))}
                </React.Fragment>
              ))}
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
