import { useState, useEffect } from 'react';
import { UserPlus, Users, LayoutDashboard, Download, Wifi, WifiOff } from 'lucide-react';
import { employeeDB, Employee } from './services/db';
import Dashboard from './components/Dashboard';
import EmployeeForm from './components/EmployeeForm';
import EmployeeList from './components/EmployeeList';
import { exportToJSON, exportToCSV, exportToExcel } from './utils/export';

type View = 'dashboard' | 'employees';

function App() {
  const [view, setView] = useState<View>('dashboard');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('الكل');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [stats, setStats] = useState({
    totalEmployees: 0,
    totalDepartments: 0,
    averageSalary: 0,
    departmentCounts: [] as { department: string; count: number }[],
  });
  const [showExportMenu, setShowExportMenu] = useState(false);

  useEffect(() => {
    const initDB = async () => {
      await employeeDB.init();
      loadEmployees();
    };
    initDB();

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const loadEmployees = async () => {
    const data = await employeeDB.getAllEmployees();
    setEmployees(data);

    const statistics = await employeeDB.getStatistics();
    setStats(statistics);
  };

  const handleSaveEmployee = async (employee: Employee) => {
    if (editingEmployee && editingEmployee.id) {
      await employeeDB.updateEmployee(editingEmployee.id, employee);
    } else {
      await employeeDB.addEmployee(employee);
    }

    loadEmployees();
    setShowForm(false);
    setEditingEmployee(null);
  };

  const handleEditEmployee = (employee: Employee) => {
    setEditingEmployee(employee);
    setShowForm(true);
  };

  const handleDeleteEmployee = async (id: number) => {
    await employeeDB.deleteEmployee(id);
    loadEmployees();
  };

  const handleExport = async (format: 'json' | 'csv' | 'excel') => {
    const data = await employeeDB.exportData();

    switch (format) {
      case 'json':
        exportToJSON(data);
        break;
      case 'csv':
        exportToCSV(data);
        break;
      case 'excel':
        exportToExcel(data);
        break;
    }

    setShowExportMenu(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-gradient-to-r from-blue-600 to-blue-800 text-white shadow-lg">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold">نظام إدارة الموظفين</h1>
              <p className="text-blue-100 mt-1">إدارة شاملة ومتطورة لبيانات الموظفين</p>
            </div>

            <div className="flex items-center gap-2">
              {isOnline ? (
                <div className="flex items-center gap-2 bg-green-500 px-4 py-2 rounded-lg">
                  <Wifi size={20} />
                  <span>متصل</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 bg-orange-500 px-4 py-2 rounded-lg">
                  <WifiOff size={20} />
                  <span>غير متصل</span>
                </div>
              )}
            </div>
          </div>

          <nav className="flex flex-wrap gap-4 mt-6">
            <button
              onClick={() => setView('dashboard')}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all ${
                view === 'dashboard'
                  ? 'bg-white text-blue-600 shadow-md'
                  : 'bg-blue-700 text-white hover:bg-blue-600'
              }`}
            >
              <LayoutDashboard size={20} />
              <span>لوحة التحكم</span>
            </button>

            <button
              onClick={() => setView('employees')}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all ${
                view === 'employees'
                  ? 'bg-white text-blue-600 shadow-md'
                  : 'bg-blue-700 text-white hover:bg-blue-600'
              }`}
            >
              <Users size={20} />
              <span>الموظفين ({employees.length})</span>
            </button>

            <button
              onClick={() => {
                setEditingEmployee(null);
                setShowForm(true);
              }}
              className="flex items-center gap-2 px-6 py-3 rounded-lg font-semibold bg-green-600 text-white hover:bg-green-700 transition-colors"
            >
              <UserPlus size={20} />
              <span>إضافة موظف</span>
            </button>

            <div className="relative">
              <button
                onClick={() => setShowExportMenu(!showExportMenu)}
                className="flex items-center gap-2 px-6 py-3 rounded-lg font-semibold bg-orange-600 text-white hover:bg-orange-700 transition-colors"
              >
                <Download size={20} />
                <span>تصدير البيانات</span>
              </button>

              {showExportMenu && (
                <div className="absolute top-full mt-2 left-0 bg-white rounded-lg shadow-xl py-2 min-w-[200px] z-10">
                  <button
                    onClick={() => handleExport('json')}
                    className="w-full px-4 py-2 text-right text-gray-700 hover:bg-gray-100 transition-colors"
                  >
                    تصدير JSON
                  </button>
                  <button
                    onClick={() => handleExport('csv')}
                    className="w-full px-4 py-2 text-right text-gray-700 hover:bg-gray-100 transition-colors"
                  >
                    تصدير CSV
                  </button>
                  <button
                    onClick={() => handleExport('excel')}
                    className="w-full px-4 py-2 text-right text-gray-700 hover:bg-gray-100 transition-colors"
                  >
                    تصدير Excel
                  </button>
                </div>
              )}
            </div>
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {view === 'dashboard' ? (
          <Dashboard stats={stats} />
        ) : (
          <EmployeeList
            employees={employees}
            onEdit={handleEditEmployee}
            onDelete={handleDeleteEmployee}
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            selectedDepartment={selectedDepartment}
            onDepartmentChange={setSelectedDepartment}
          />
        )}
      </main>

      {showForm && (
        <EmployeeForm
          employee={editingEmployee}
          onSave={handleSaveEmployee}
          onCancel={() => {
            setShowForm(false);
            setEditingEmployee(null);
          }}
        />
      )}

      <footer className="bg-gray-800 text-white py-6 mt-12">
        <div className="container mx-auto px-4 text-center">
          <p>© 2024 نظام إدارة الموظفين - يعمل بدون اتصال بالإنترنت</p>
          <p className="text-gray-400 text-sm mt-2">
            جميع البيانات محفوظة محلياً في متصفحك
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
