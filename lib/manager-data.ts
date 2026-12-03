export type BookingStatus = 'Confirmed' | 'Checked In' | 'Pending' | 'Checked Out' | 'Cancelled'
export interface Property { id: string; name: string; address: string; rate: number; maxGuests: number; code: string }
export interface Guest { id: string; name: string; email: string; phone: string; nationality: string; documentId: string }
export interface Booking { id: string; propertyId: string; guestId: string; checkIn: string; checkOut: string; total: number; status: BookingStatus; notes?: string }
export const DEMO_TODAY = '2026-06-15'
export const initialProperties: Property[] = [
  { id:'p1', name:'The Palm House', address:'12 Ocean Drive, Lisbon', rate:240, maxGuests:4, code:'PH' },
  { id:'p2', name:'Casa da Luz', address:'8 Rua da Rosa, Lisbon', rate:185, maxGuests:2, code:'CL' },
  { id:'p3', name:'Alfama Loft', address:'24 Largo do Chafariz, Lisbon', rate:160, maxGuests:3, code:'AL' },
  { id:'p4', name:'The Garden Apartment', address:'6 Avenida da Liberdade, Lisbon', rate:210, maxGuests:4, code:'GA' },
]
export const initialGuests: Guest[] = [
  {id:'g1',name:'Sophie Williams',email:'sophie.williams@email.com',phone:'+44 7700 900123',nationality:'British',documentId:'4821'},
  {id:'g2',name:'Daniel Anderson',email:'daniel.anderson@email.com',phone:'+1 415 555 0142',nationality:'American',documentId:'7294'},
  {id:'g3',name:'Emma Laurent',email:'emma.laurent@email.com',phone:'+33 6 12 34 56 78',nationality:'French',documentId:'1938'},
  {id:'g4',name:'James Mitchell',email:'james.mitchell@email.com',phone:'+44 7700 900456',nationality:'British',documentId:'6042'},
  {id:'g5',name:'Olivia Chen',email:'olivia.chen@email.com',phone:'+1 212 555 0186',nationality:'American',documentId:'8375'},
  {id:'g6',name:'Lucas Weber',email:'lucas.weber@email.com',phone:'+49 151 1234567',nationality:'German',documentId:'2951'},
]
export const initialBookings: Booking[] = [
  {id:'b1',propertyId:'p1',guestId:'g1',checkIn:'2026-06-15',checkOut:'2026-06-19',total:960,status:'Confirmed'},
  {id:'b2',propertyId:'p2',guestId:'g2',checkIn:'2026-06-15',checkOut:'2026-06-18',total:555,status:'Confirmed'},
  {id:'b3',propertyId:'p3',guestId:'g3',checkIn:'2026-06-11',checkOut:'2026-06-15',total:640,status:'Checked In'},
  {id:'b4',propertyId:'p4',guestId:'g4',checkIn:'2026-06-12',checkOut:'2026-06-17',total:1050,status:'Checked In'},
  {id:'b5',propertyId:'p3',guestId:'g5',checkIn:'2026-06-18',checkOut:'2026-06-22',total:640,status:'Pending'},
  {id:'b6',propertyId:'p1',guestId:'g6',checkIn:'2026-06-23',checkOut:'2026-06-28',total:1200,status:'Confirmed'},
]
export const nightsBetween = (start: string, end: string) => Math.round((Date.parse(`${end}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / 86400000)
export const money = (amount: number) => new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(amount)
export const shortDate = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB',{month:'short',day:'numeric',timeZone:'UTC'})
export const initials = (name: string) => name.split(' ').map(part=>part[0]).slice(0,2).join('').toUpperCase()
