// src/hooks/useReservation.js
import { useContext } from 'react';
import { ReservationContext } from '../context/ReservationContext';

export const useReservation = () => useContext(ReservationContext);