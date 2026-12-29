import React, { useState } from 'react';
import {
  MapPin,
  Phone,
  Clock,
  MessageCircle,
  Mail,
  Send,
  CheckCircle2,
  AlertCircle,
  Store,
  Bike,
  ShoppingBasket,
} from 'lucide-react';
import api from '../services/api';
import { MagneticButton } from './motion/MotionPrimitives';

const partnerCards = [
  {
    icon: Store,
    title: 'List Your Restaurant',
    desc: 'Reach more hungry customers in your area with zero hassle.',
    subject: 'Restaurant Partnership Request',
    tone: 'bg-[#FFF4EB] text-[#FC8019] border-orange-200',
  },
  {
    icon: Bike,
    title: 'Become a Delivery Partner',
    desc: 'Deliver orders inside your own local zone and earn daily.',
    subject: 'Delivery Rider Onboarding Inquiry',
    tone: 'bg-[#ECFBF4] text-[#0C831F] border-emerald-200',
  },
  {
    icon: ShoppingBasket,
    title: 'Gaon Mart Supplier',
    desc: 'Supply fresh vegetables, dairy & staples directly to families.',
    subject: 'Gaon Mart Store / Supplier Inquiry',
    tone: 'bg-blue-50 text-blue-600 border-blue-200',
  },
];

const Contact: React.FC = () => {
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const prefillPartner = (subject: string) => {
    setFormData((prev) => ({ ...prev, message: `Hi Gaon Zaika team, I am interested in: ${subject}.` }));
    document.getElementById('contact-form-box')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);
    try {
      const res = await api.post('/push-notifications/contact-admin', {
        name: formData.name.trim(),
        email: formData.email.trim(),
        role: 'website_visitor',
        subject: formData.phone ? `Website Inquiry (${formData.phone})` : 'Website Inquiry',
        message: formData.message.trim(),
      });
      if (res.data?.success) {
        setStatus({ type: 'success', text: 'Message sent! Our team will contact you soon.' });
        setFormData({ name: '', email: '', phone: '', message: '' });
      } else {
        setStatus({ type: 'error', text: res.data?.message || 'Could not send message.' });
      }
    } catch (err: any) {
      setStatus({
        type: 'error',
        text: err.response?.data?.message || 'Could not send right now. Please message us on WhatsApp!',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const openWhatsApp = () => {
    window.open('https://wa.me/918182838680?text=Hello, I would like to know more about Gaon Zaika.', '_blank');
  };

  return (
    <section id="contact" className="py-16 sm:py-24 bg-[#FFF9F3] border-t border-orange-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Partner With Us — Just like Swiggy / Zomato / Dunzo */}
        <div>
          <div className="text-center max-w-2xl mx-auto mb-8">
            <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-[#FC8019] bg-[#FFF4EB] border border-orange-200 px-3 py-1 rounded-full mb-2">
              Grow With Gaon Zaika
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-gray-900">
              Partner with us
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {partnerCards.map((p) => (
              <button
                key={p.title}
                onClick={() => prefillPartner(p.subject)}
                className="bg-white rounded-3xl border border-gray-200 hover:border-[#FC8019] p-6 text-left shadow-sm hover:shadow-lg transition space-y-3"
              >
                <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${p.tone}`}>
                  <p.icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-extrabold text-gray-900">{p.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{p.desc}</p>
                <div className="text-xs font-extrabold text-[#FC8019]">Get Started →</div>
              </button>
            ))}
          </div>
        </div>

        {/* Contact Info + Live Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          <div className="lg:col-span-5 bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 space-y-5 shadow-sm">
            <h3 className="text-2xl font-black text-gray-900">Contact Us</h3>
            {[
              { icon: MapPin, label: 'Address', value: 'Gaon Zaika, Janghai, Prayagraj, Uttar Pradesh' },
              { icon: Phone, label: 'Phone', value: '+91 81828 38680  •  +91 90057 54137' },
              { icon: Mail, label: 'Email', value: 'gaonzaika@gmail.com' },
              { icon: Clock, label: 'Delivery Hours', value: 'Monday – Sunday · 11:00 AM – 11:00 PM' },
            ].map((item) => (
              <div key={item.label} className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#FFF4EB] text-[#FC8019] flex items-center justify-center shrink-0">
                  <item.icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-gray-500">{item.label}</div>
                  <div className="text-sm font-bold text-gray-900">{item.value}</div>
                </div>
              </div>
            ))}

            <button
              onClick={openWhatsApp}
              className="w-full mt-3 inline-flex items-center justify-center gap-2 bg-[#0C831F] hover:bg-[#096718] text-white px-5 py-3.5 rounded-2xl text-sm font-extrabold shadow-sm transition"
            >
              <MessageCircle className="w-5 h-5" /> Chat on WhatsApp
            </button>
          </div>

          <div
            id="contact-form-box"
            className="lg:col-span-7 bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-sm"
          >
            <h3 className="text-2xl font-black text-gray-900 mb-1">Send us a message</h3>
            <p className="text-sm text-gray-500 mb-5">
              Sent directly to our Support Inbox — we reply quickly.
            </p>

            {status && (
              <div
                className={`mb-4 rounded-xl px-4 py-3 text-sm font-semibold flex items-center gap-2 border ${
                  status.type === 'success'
                    ? 'bg-[#ECFBF4] border-emerald-200 text-[#0C831F]'
                    : 'bg-red-50 border-red-200 text-red-700'
                }`}
              >
                {status.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                {status.text}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Your Name *"
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:bg-white focus:ring-2 focus:ring-orange-400 outline-none"
                />
                <input
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Email Address *"
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:bg-white focus:ring-2 focus:ring-orange-400 outline-none"
                />
              </div>
              <input
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Phone Number (Optional)"
                className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:bg-white focus:ring-2 focus:ring-orange-400 outline-none"
              />
              <textarea
                name="message"
                rows={4}
                required
                value={formData.message}
                onChange={handleChange}
                placeholder="Write your message, feedback, or partnership inquiry *"
                className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:bg-white focus:ring-2 focus:ring-orange-400 outline-none resize-none"
              />
              <MagneticButton
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#FC8019] to-[#FF5200] hover:from-[#EA580C] hover:to-[#E04300] disabled:opacity-60 text-white px-6 py-3.5 rounded-2xl text-sm font-extrabold shadow-md transition"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Sending...' : 'Send Message'}
              </MagneticButton>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
