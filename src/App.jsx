import React, { useState, useEffect } from 'react';
import Modal from 'react-modal';
import { SnackbarProvider, useSnackbar } from 'notistack';
import { 
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  Legend
} from 'recharts';
import { MdDelete, MdEdit } from 'react-icons/md';
import { Button } from 'react-bootstrap';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

Modal.setAppElement('#root');

const COLORS = ['#A000FF', '#FF9304', '#FDE006'];

function ExpenseTracker() {
  const { enqueueSnackbar } = useSnackbar();
  
  // States
  const [walletBalance, setWalletBalance] = useState(() => Number(localStorage.getItem('wallet')) || 5000);
  const [expenses, setExpenses] = useState(() => JSON.parse(localStorage.getItem('expenses')) || []);
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [isIncomeModalOpen, setIsIncomeModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  
  // Form States
  const [formData, setFormData] = useState({ title: '', price: '', category: 'Food', date: '' });
  const [incomeAmount, setIncomeAmount] = useState('');
  const [currentEditId, setCurrentEditId] = useState(null);

  // Sync to LocalStorage
  useEffect(() => {
    localStorage.setItem('wallet', walletBalance);
    localStorage.setItem('expenses', JSON.stringify(expenses));
  }, [walletBalance, expenses]);

  // Handlers
  const handleAddIncome = (e) => {
    e.preventDefault();
    setWalletBalance(prev => prev + Number(incomeAmount));
    setIncomeAmount('');
    setIsIncomeModalOpen(false);
    enqueueSnackbar("Income added!", { variant: 'success' });
  };

  const handleAddExpense = (e) => {
    e.preventDefault();
    const amt = Number(formData.price);
    if (amt > walletBalance) {
      enqueueSnackbar("You don't have enough balance!", { variant: 'error' });
      return;
    }
    const newExpense = { ...formData, amount: amt, id: Date.now() };
    setExpenses([newExpense, ...expenses]);
    setWalletBalance(prev => prev - amt);
    setFormData({ title: '', price: '', category: 'Food', date: '' });
    setIsExpenseModalOpen(false);
  };

  const handleEditClick = (exp) => {
    setCurrentEditId(exp.id);
    setFormData({ title: exp.title, price: exp.price, category: exp.category, date: exp.date });
    setIsEditModalOpen(true);
  };

  const handleUpdateExpense = (e) => {
    e.preventDefault();
    const newPrice = Number(formData.price);
    const oldExpense = expenses.find(exp => exp.id === currentEditId);
    const diff = newPrice - oldExpense.price;

    if (diff > walletBalance) {
      enqueueSnackbar("Insufficient balance to update!", { variant: 'error' });
      return;
    }

    setExpenses(expenses.map(exp => exp.id === currentEditId ? { ...formData, price: newPrice, id: exp.id } : exp));
    setWalletBalance(prev => prev - diff);
    setIsEditModalOpen(false);
    setFormData({ title: '', price: '', category: 'Food', date: '' });
  };

  const deleteExpense = (id, price) => {
    setExpenses(expenses.filter(exp => exp.id !== id));
    setWalletBalance(prev => prev + Number(price));
  };

  const getChartData = () => {
    const data = expenses.reduce((acc, curr) => {
      acc[curr.category] = (acc[curr.category] || 0) + Number(curr.price);
      return acc;
    }, {});
    return Object.keys(data).map(key => ({ name: key, value: data[key] }));
  };
const renderCustomLabel = ({ name, percent }) => {
  return `${name} ${(percent * 100).toFixed(0)}%`;
};
  return (
    <div className='app-wrapper'>
      <h1>Expense Tracker</h1>
      
      <div className='tracker-container'>
        <div className='card-item'>
          <div className="card-label">Wallet Balance: <span>{walletBalance}</span></div>
          <Button onClick={() => setIsIncomeModalOpen(true)} variant="success">+ Add Income</Button>
        </div>

        <div className='card-item'>
          <div className="card-label">Expenses: <span>{expenses.reduce((a, b) => a + Number(b.price), 0)}</span></div>
          <Button onClick={() => setIsExpenseModalOpen(true)} variant="danger">+ Add Expense</Button>
        </div>

        <div className='card-item chart-box'>
          {/* <ResponsiveContainer width="100%" height={150}>
            <PieChart>
              <Pie data={getChartData().length ? getChartData() : [{value: 1}]} innerRadius={0} outerRadius={60} dataKey="value">
                {getChartData().map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
              <Legend verticalAlign="bottom" height={36}/>
            </PieChart>
          </ResponsiveContainer> */}
          <ResponsiveContainer width="100%" height={250}>
    <PieChart>
      <Pie
        data={getChartData().length ? getChartData() : [{ name: 'Empty', value: 1 }]}
        cx="50%"
        cy="50%"
        innerRadius={0}
        outerRadius={80}
        paddingAngle={5}
        dataKey="value"
        label={renderCustomLabel} // This adds the text labels
      >
        {getChartData().map((entry, index) => (
          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
        ))}
      </Pie>
      <Tooltip />
      {/* Legend helps identify categories if labels overlap on mobile */}
      <Legend verticalAlign="bottom" height={36}/>
    </PieChart>
  </ResponsiveContainer>
        </div>
      </div>

      <div className='tracking-grid'>
        <div className='recent-list'>
          <h3>Transactions</h3>
          <div className="transaction-container">
            {expenses.map(exp => (
              <div key={exp.id} className="transaction-item">
                <div className="item-details">
                  <strong>{exp.title}</strong>
                  <small>{exp.date} | {exp.category}</small>
                </div>
                <div className="actions">
                  <span className="price-tag">${exp.price}</span>
                  <button className="icon-btn edit" onClick={() => handleEditClick(exp)}><MdEdit /></button>
                  <button className="icon-btn delete" onClick={() => deleteExpense(exp.id, exp.price)}><MdDelete /></button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className='bar-chart-section'>
          <h3>Top Expenses</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={getChartData()} layout="vertical">
              <XAxis type="number" hide />
              <YAxis dataKey="name" type="category" width={80} stroke="#fff" />
              <Tooltip cursor={{ fill: 'transparent' }} />
              <Bar dataKey="value" fill="#8784d8" radius={[0, 10, 10, 0]} barSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Modal logic for Add/Edit/Income */}
      <Modal isOpen={isIncomeModalOpen} onRequestClose={() => setIsIncomeModalOpen(false)} className="expense-modal" overlayClassName="overlay">
        <h3>Add Balance</h3>
        <form onSubmit={handleAddIncome} className="modal-form">
          <input required type="number" placeholder="Income Amount" value={incomeAmount} onChange={e => setIncomeAmount(e.target.value)} />
          <Button type="submit" variant="warning">Add Balance</Button>
          <Button type="button" variant="secondary" onClick={() => setIsIncomeModalOpen(false)}>Cancel</Button>
        </form>
      </Modal>

      <Modal isOpen={isExpenseModalOpen || isEditModalOpen} onRequestClose={() => {setIsExpenseModalOpen(false); setIsEditModalOpen(false);}} className="expense-modal" overlayClassName="overlay">
        <h3>{isEditModalOpen ? "Edit Expense" : "Add Expense"}</h3>
        <form onSubmit={isEditModalOpen ? handleUpdateExpense : handleAddExpense} className="modal-form">
          <input required name="title" placeholder="Title" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
          <input required name="price" type="number" placeholder="Price" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} />
          <select name="category" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
            <option value="Food">Food</option>
            <option value="Entertainment">Entertainment</option>
            <option value="Travel">Travel</option>
          </select>
          <input required name="date" type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} />
          <Button type="submit" variant="warning">{isEditModalOpen ? "Edit Expense" : "Add Expense"}</Button>
          <Button type="button" variant="secondary" onClick={() => {setIsExpenseModalOpen(false); setIsEditModalOpen(false);}}>Cancel</Button>
        </form>
      </Modal>
    </div>
  );
}

export default function App() {
  return (
    <SnackbarProvider maxSnack={3}>
      <ExpenseTracker />
    </SnackbarProvider>
  );
}