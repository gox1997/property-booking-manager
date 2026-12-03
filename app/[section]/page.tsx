import { notFound } from 'next/navigation'
import { Dashboard } from '@/components/manager/dashboard'
import { BookingsView } from '@/components/manager/bookings'
import { PropertiesView, GuestsView } from '@/components/manager/directory'
export default async function Page({params}:{params:Promise<{section:string}>}) { const {section}=await params; if(section==='dashboard') return <Dashboard />; if(section==='bookings') return <BookingsView />; if(section==='properties') return <PropertiesView />; if(section==='guests') return <GuestsView />; notFound() }
