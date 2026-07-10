////////////////////////////////////////////////////////////////
// 1. .env
////////////////////////////////////////////////////////////////
VITE_SUPABASE_URL=https://inwmnffkqjcsgxwhdlsd.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imlud21uZmZrcWpjc2d4d2hkbHNkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM2ODIzNjUsImV4cCI6MjA5OTI1ODM2NX0.SUlyW7_UCCEojxmT_qGRwiDGuOmwaH4iP1-MqEAfASk

////////////////////////////////////////////////////////////////
// 2. src/lib/supabase.ts
////////////////////////////////////////////////////////////////
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

////////////////////////////////////////////////////////////////
// 3. src/types/index.ts
////////////////////////////////////////////////////////////////
export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: 'admin' | 'staff' | 'customer';
  phone?: string;
}

export interface Service {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  pitch: string;
  features: string[];
  is_active: boolean;
}

export interface Lead {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  message: string;
  status: 'new' | 'in_progress' | 'completed';
  created_at: string;
}

////////////////////////////////////////////////////////////////
// 4. src/components/layout/Navbar.tsx
////////////////////////////////////////////////////////////////
import { Link } from 'react-router-dom';
import { Phone, Mail } from 'lucide-react';

export default function Navbar() {
  return (
    <nav className="fixed w-full z-50">
      <div className="bg-slate-900 text-white py-2 px-6 hidden md:flex justify-between items-center text-xs">
        <div className="flex gap-6">
          <span className="flex items-center gap-2"><Phone size={14}/> 01968673241</span>
          <span className="flex items-center gap-2"><Mail size={14}/> mdminhajam@gmail.com</span>
        </div>
        <div className="font-bold tracking-widest uppercase">Expert Agency Solutions</div>
      </div>
      <div className="bg-white/90 backdrop-blur-md border-b px-6 py-4 flex justify-between items-center">
        <Link to="/" className="text-2xl font-black text-slate-900">AGENCY<span className="text-blue-600">.</span></Link>
        <div className="hidden md:flex gap-8 font-bold text-slate-600">
          <Link to="/" className="hover:text-blue-600">Home</Link>
          <Link to="/services" className="hover:text-blue-600">Services</Link>
          <Link to="/contact" className="hover:text-blue-600">Contact</Link>
          <Link to="/login" className="bg-blue-600 text-white px-5 py-2 rounded-lg">Login</Link>
        </div>
      </div>
    </nav>
  );
}

////////////////////////////////////////////////////////////////
// 5. src/components/sections/ContactForm.tsx
////////////////////////////////////////////////////////////////
import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';

export default function ContactForm() {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', msg: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.from('leads').insert([{
      full_name: formData.name, email: formData.email, phone: formData.phone, message: formData.msg
    }]);
    setLoading(false);
    if (!error) {
      alert("Request Sent! We will call you at 01968673241");
      setFormData({ name: '', email: '', phone: '', msg: '' });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl shadow-2xl border space-y-4">
      <input required className="w-full p-3 border rounded-lg" placeholder="Name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
      <input required className="w-full p-3 border rounded-lg" type="email" placeholder="Email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
      <input required className="w-full p-3 border rounded-lg" placeholder="Phone (e.g. 01968673241)" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
      <textarea className="w-full p-3 border rounded-lg h-32" placeholder="Describe your project" value={formData.msg} onChange={e => setFormData({...formData, msg: e.target.value})} />
      <button disabled={loading} className="w-full bg-blue-600 text-white font-bold py-4 rounded-lg hover:bg-blue-700 transition-all">
        {loading ? 'Sending...' : 'Get Free Quote Now'}
      </button>
    </form>
  );
}

////////////////////////////////////////////////////////////////
// 6. src/pages/public/Home.tsx
////////////////////////////////////////////////////////////////
import ContactForm from '../../components/sections/ContactForm';

export default function Home() {
  return (
    <div className="bg-slate-50 min-h-screen">
      <section className="pt-40 pb-20 px-4 max-w-7xl mx-auto grid md:grid-cols-2 gap-16 items-center">
        <div>
          <h1 className="text-5xl md:text-7xl font-black text-slate-900 leading-tight">
            Premium Branding & <span className="text-blue-600">Digital Solutions</span>
          </h1>
          <p className="mt-6 text-xl text-slate-600">Expertise in Printing, Government E-Services, and AI-Driven Digital Marketing.</p>
          <div className="mt-10 flex gap-4">
            <a href="#quote" className="bg-blue-600 text-white px-8 py-4 rounded-xl font-bold shadow-lg">Our Services</a>
            <a href="tel:01968673241" className="bg-white border-2 border-slate-200 px-8 py-4 rounded-xl font-bold">Call Now</a>
          </div>
        </div>
        <div id="quote">
          <ContactForm />
        </div>
      </section>
    </div>
  );
}

////////////////////////////////////////////////////////////////
// 7. src/pages/admin/AdminDashboard.tsx
////////////////////////////////////////////////////////////////
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

export default function AdminDashboard() {
  const [leads, setLeads] = useState<any[]>([]);

  useEffect(() => {
    const fetchLeads = async () => {
      const { data } = await supabase.from('leads').select('*').order('created_at', { ascending: false });
      setLeads(data || []);
    };
    fetchLeads();
  }, []);

  return (
    <div className="p-8 pt-32 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard - Inbound Leads</h1>
      <div className="bg-white rounded-xl shadow-md overflow-hidden border">
        <table className="w-full text-left">
          <thead className="bg-slate-900 text-white uppercase text-xs">
            <tr>
              <th className="p-4">Customer</th>
              <th className="p-4">Contact</th>
              <th className="p-4">Message</th>
              <th className="p-4 text-right">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {leads.map(lead => (
              <tr key={lead.id} className="hover:bg-blue-50 transition-colors">
                <td className="p-4 font-bold">{lead.full_name}</td>
                <td className="p-4 text-sm">{lead.phone} <br/> {lead.email}</td>
                <td className="p-4 text-sm text-slate-600">{lead.message}</td>
                <td className="p-4 text-right text-xs">{new Date(lead.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

////////////////////////////////////////////////////////////////
// 8. src/App.tsx
////////////////////////////////////////////////////////////////
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Home from './pages/public/Home';
import AdminDashboard from './pages/admin/AdminDashboard';
import Login from './pages/auth/Login';

function App() {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/login" element={<Login />} />
      </Routes>
    </Router>
  );
}

export default App;

////////////////////////////////////////////////////////////////
// 9. tailwind.config.js
////////////////////////////////////////////////////////////////
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: "#2563eb",
          dark: "#0f172a"
        }
      }
    },
  },
  plugins: [],
}

////////////////////////////////////////////////////////////////
// 10. index.html
////////////////////////////////////////////////////////////////
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Enterprise Agency | Premium Branding & Digital Solutions</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>