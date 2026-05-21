import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ShopLayout from '../layouts/ShopLayout';
import { MessageCircle, Mail, AlertTriangle, ArrowRight } from 'lucide-react';
import { toast } from 'react-toastify';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';

const Support = () => {
  const { t } = useTranslation();
  const { userInfo } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  const [ticketType, setTicketType] = useState('complaint');
  const [message, setMessage] = useState('');
  const [orderId, setOrderId] = useState('');

  const handleSubmitTicket = (e) => {
    e.preventDefault();
    if (!userInfo) {
      toast.error('Please log in to submit a ticket.');
      navigate('/login');
      return;
    }
    // Mock submit
    toast.success('Your support ticket has been submitted. Our team will contact you shortly.', { icon: '✅' });
    setMessage('');
    setOrderId('');
  };

  return (
    <ShopLayout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-12">
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">{t('support.title')}</h1>
          <p className="text-sm text-gray-500 max-w-xl mx-auto">
            {t('support.subtitle')}
          </p>
        </div>

        {/* Quick Contact Methods */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <a href="https://wa.me/919876543210?text=I%20need%20help%20with%20my%20OmniBazaar%20account" target="_blank" rel="noopener noreferrer" className="bg-green-50 border border-green-200 rounded-2xl p-6 flex items-center gap-4 hover:shadow-md transition-all">
            <div className="w-14 h-14 bg-green-500 text-white rounded-full flex items-center justify-center flex-shrink-0">
              <MessageCircle size={24} />
            </div>
            <div>
              <h3 className="font-bold text-green-900">WhatsApp Chat</h3>
              <p className="text-xs text-green-700 mt-1">{t('support.whatsapp_desc')}</p>
            </div>
          </a>

          <a href="mailto:support@omnibazaar.com?subject=Support%20Request" className="bg-rose-50 border border-rose-200 rounded-2xl p-6 flex items-center gap-4 hover:shadow-md transition-all">
            <div className="w-14 h-14 bg-rose-500 text-white rounded-full flex items-center justify-center flex-shrink-0">
              <Mail size={24} />
            </div>
            <div>
              <h3 className="font-bold text-rose-900">Email Support</h3>
              <p className="text-xs text-rose-700 mt-1">{t('support.email_desc')}</p>
            </div>
          </a>
        </div>

        {/* Support Ticket Form */}
        <div className="bg-white border border-gray-200 rounded-3xl p-8 shadow-sm">
          <div className="flex items-center gap-2 mb-6 border-b border-gray-100 pb-4">
            <AlertTriangle className="text-indigo-600" size={20} />
            <h2 className="text-xl font-extrabold text-gray-900">{t('support.form_title')}</h2>
          </div>
          
          <form onSubmit={handleSubmitTicket} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">{t('support.form_type')}</label>
                <select 
                  value={ticketType}
                  onChange={(e) => setTicketType(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="complaint">{t('support.type_complaint')}</option>
                  <option value="cancellation">{t('support.type_cancel')}</option>
                  <option value="help">{t('support.type_help')}</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">Order ID (Optional)</label>
                <input 
                  type="text" 
                  value={orderId}
                  onChange={(e) => setOrderId(e.target.value)}
                  placeholder="e.g. ord_123456"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">{t('support.form_desc')}</label>
              <textarea 
                rows="4"
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={t('support.form_desc_placeholder')}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              ></textarea>
            </div>

            <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-sm uppercase tracking-wider py-4 rounded-xl flex items-center justify-center gap-2 transition-all">
              {t('support.submit_btn')} <ArrowRight size={16} />
            </button>
          </form>
        </div>

      </div>
    </ShopLayout>
  );
};

export default Support;
