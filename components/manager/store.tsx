'use client'
import { createContext, useContext, useState } from 'react'
import { Booking, Guest, Property, initialBookings, initialGuests, initialProperties } from '@/lib/manager-data'

type Store = { properties: Property[]; guests: Guest[]; bookings: Booking[]; setProperties: React.Dispatch<React.SetStateAction<Property[]>>; setGuests: React.Dispatch<React.SetStateAction<Guest[]>>; setBookings: React.Dispatch<React.SetStateAction<Booking[]>>; bookingOpen: boolean; setBookingOpen: (open:boolean)=>void }
const Context = createContext<Store | null>(null)
export function ManagerProvider({children}:{children:React.ReactNode}) {
 const [properties,setProperties]=useState(initialProperties); const [guests,setGuests]=useState(initialGuests); const [bookings,setBookings]=useState(initialBookings); const [bookingOpen,setBookingOpen]=useState(false)
 return <Context.Provider value={{properties,guests,bookings,setProperties,setGuests,setBookings,bookingOpen,setBookingOpen}}>{children}</Context.Provider>
}
export function useManager(){const value=useContext(Context); if(!value) throw new Error('Manager provider is missing'); return value}
