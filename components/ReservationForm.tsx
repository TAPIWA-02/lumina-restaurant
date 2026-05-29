"use client";
import { useState } from 'react';
import { supabase } from '../public/utils/supabase'; // Adjust path if needed

export default function ReservationForm() {
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    
    const { error } = await supabase.from('reservations').insert({
      name: formData.get('name'),
      date: formData.get('date'),
      guests: Number(formData.get('guests')),
      email: formData.get('email'),
    });

    setLoading(false);
    if (error) alert('Error saving reservation: ' + error.message);
    else alert('Reservation successful!');
  }

  return (
    <form onSubmit={handleSubmit} className="p-6 bg-charcoal text-white rounded-lg shadow-xl">
      <input name="name" placeholder="Full Name" required className="block w-full p-2 mb-4 bg-gray-800" />
      <input type="date" name="date" required className="block w-full p-2 mb-4 bg-gray-800" />
      <input type="number" name="guests" placeholder="Number of Guests" required className="block w-full p-2 mb-4 bg-gray-800" />
      <input type="email" name="email" placeholder="Email" required className="block w-full p-2 mb-4 bg-gray-800" />
      <button type="submit" disabled={loading} className="px-4 py-2 bg-gold">
        {loading ? 'Booking...' : 'Confirm Reservation'}
      </button>
    </form>
  );
}