
import React, { useMemo } from 'react';
import { Complaint, Status, Category } from '../../types';
import Card from '../shared/Card';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell } from 'recharts';

interface InsightsProps {
  complaints: Complaint[];
}

const StatCard: React.FC<{ title: string; value: number; color: string }> = ({ title, value, color }) => (
  <Card className={`border-l-4 ${color}`}>
    <p className="text-sm text-gray-500">{title}</p>
    <p className="text-3xl font-bold">{value}</p>
  </Card>
);

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AF19FF'];

const Insights: React.FC<InsightsProps> = ({ complaints }) => {
  const stats = useMemo(() => {
    return {
      total: complaints.length,
      resolved: complaints.filter(c => c.status === Status.Resolved).length,
      pending: complaints.filter(c => c.status === Status.Pending).length,
      inProgress: complaints.filter(c => c.status === Status.InProgress).length,
      escalated: complaints.filter(c => c.status === Status.Escalated).length,
    };
  }, [complaints]);

  const categoryData = useMemo(() => {
    const counts = complaints.reduce((acc, c) => {
      acc[c.category] = (acc[c.category] || 0) + 1;
      return acc;
    }, {} as Record<Category, number>);
    return Object.entries(counts).map(([name, value]) => ({ name, count: value }));
  }, [complaints]);

  const statusData = useMemo(() => {
     return [
        {name: Status.Pending, value: stats.pending},
        {name: Status.InProgress, value: stats.inProgress},
        {name: Status.Resolved, value: stats.resolved},
        {name: Status.Escalated, value: stats.escalated},
     ].filter(d => d.value > 0);
  }, [stats]);


  const SimulatedHeatmap: React.FC = () => (
    <div className="w-full h-96 bg-gray-200 rounded-lg relative overflow-hidden">
        <div className="absolute inset-0 bg-blue-100 opacity-50"></div>
        <p className="absolute top-2 left-2 text-gray-600 font-semibold z-10">Simulated Complaint Heatmap</p>
        {complaints.map(c => {
            const top = (c.location.lat - 28.6089) * 10000;
            const left = (c.location.lng - 77.2040) * 10000;
            return (
                <div 
                    key={c.id} 
                    className="absolute w-3 h-3 bg-red-500 rounded-full opacity-60 transform -translate-x-1/2 -translate-y-1/2"
                    style={{top: `${top}%`, left: `${left}%`}}
                    title={`${c.category} - ${c.status}`}
                ></div>
            )
        })}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard title="Total" value={stats.total} color="border-primary" />
        <StatCard title="Resolved" value={stats.resolved} color="border-success" />
        <StatCard title="Pending" value={stats.pending} color="border-accent" />
        <StatCard title="In Progress" value={stats.inProgress} color="border-info" />
        <StatCard title="Escalated" value={stats.escalated} color="border-danger" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <h3 className="font-semibold mb-4">Complaints by Category</h3>
             <ResponsiveContainer width="100%" height={300}>
              <BarChart data={categoryData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                <XAxis dataKey="name" tick={{fontSize: 12}} angle={-25} textAnchor="end" height={60} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
          <Card>
            <h3 className="font-semibold mb-4">Complaints by Status</h3>
            <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                    <Pie data={statusData} cx="50%" cy="50%" labelLine={false} outerRadius={100} fill="#8884d8" dataKey="value" nameKey="name" label={({name, percent}) => `${name} ${(percent * 100).toFixed(0)}%`}>
                        {statusData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                    </Pie>
                    <Tooltip/>
                </PieChart>
            </ResponsiveContainer>
          </Card>
      </div>

      <Card>
        <SimulatedHeatmap/>
      </Card>
    </div>
  );
};

export default Insights;
