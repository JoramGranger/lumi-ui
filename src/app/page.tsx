'use client'
import { useState, useEffect } from 'react'
import { Bell, CheckCircle, Clock, Smartphone } from 'lucide-react'

interface ServiceRequest {
  _id: string
  cube_id: string
  table_number: number
  request_type: string
  status: string
  received_at: string
  timestamp: number
}

export default function Dashboard() {
  const [requests, setRequests] = useState<ServiceRequest[]>([])
  const [loading, setLoading] = useState(true)

  // Fetch requests
  const fetchRequests = async () => {
    try {
      const response = await fetch('http://localhost:8001/api/requests')
      const data = await response.json()
      setRequests(data.requests || [])
      setLoading(false)
    } catch (error) {
      console.error('Failed to fetch requests:', error)
      setLoading(false)
    }
  }

  // Mark request as completed
  const markCompleted = async (requestId: string) => {
    try {
      await fetch(`http://localhost:8001/api/requests/${requestId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'completed' })
      })
      fetchRequests() // Refresh list
    } catch (error) {
      console.error('Failed to update request:', error)
    }
  }

  // Auto-refresh every 2 seconds
  useEffect(() => {
    fetchRequests()
    const interval = setInterval(fetchRequests, 2000)
    return () => clearInterval(interval)
  }, [])

  const pendingRequests = requests.filter(r => r.status === 'pending')
  const completedRequests = requests.filter(r => r.status === 'completed')

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-800">Lumi Dashboard</h1>
          <div className="flex items-center space-x-2">
            <Smartphone className="w-5 h-5 text-blue-500" />
            <span className="text-sm text-gray-600">Mobile Staff View</span>
          </div>
        </div>
        
        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mt-4">
          <div className="bg-red-50 p-3 rounded-lg">
            <div className="flex items-center">
              <Bell className="w-5 h-5 text-red-500 mr-2" />
              <span className="text-sm font-medium text-red-700">Pending</span>
            </div>
            <p className="text-2xl font-bold text-red-600 mt-1">{pendingRequests.length}</p>
          </div>
          <div className="bg-green-50 p-3 rounded-lg">
            <div className="flex items-center">
              <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
              <span className="text-sm font-medium text-green-700">Completed</span>
            </div>
            <p className="text-2xl font-bold text-green-600 mt-1">{completedRequests.length}</p>
          </div>
        </div>
      </div>

      {/* Pending Requests */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-4">
        <h2 className="text-lg font-semibold text-gray-800 mb-3">🔴 Active Requests</h2>
        {loading ? (
          <div className="text-center py-8">
            <Clock className="w-8 h-8 animate-spin mx-auto text-gray-400" />
            <p className="text-gray-500 mt-2">Loading requests...</p>
          </div>
        ) : pendingRequests.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">No pending requests</p>
            <p className="text-sm text-gray-400 mt-1">Press cube buttons to test</p>
          </div>
        ) : (
          <div className="space-y-3">
            {pendingRequests.map((request) => (
              <div key={request._id} className="border border-red-200 rounded-lg p-4 bg-red-50">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-lg text-gray-800">Table {request.table_number}</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        request.request_type === 'SERVICE' ? 'bg-blue-100 text-blue-800' :
                        request.request_type === 'BILL' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-purple-100 text-purple-800'
                      }`}>
                        {request.request_type}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      {new Date(request.received_at).toLocaleTimeString()}
                    </p>
                    <p className="text-xs text-gray-500">Cube: {request.cube_id}</p>
                  </div>
                  
                  {/* Complete Button */}
                  <button
                    onClick={() => markCompleted(request._id)}
                    className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg font-medium text-sm"
                  >
                    ✓ Complete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Completed */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <h2 className="text-lg font-semibold text-gray-800 mb-3">✅ Recently Completed</h2>
        {completedRequests.slice(0, 5).length === 0 ? (
          <p className="text-gray-500 text-center py-4">No completed requests yet</p>
        ) : (
          <div className="space-y-2">
            {completedRequests.slice(0, 5).map((request) => (
              <div key={request._id} className="border border-gray-200 rounded-lg p-3 bg-gray-50">
                <div className="flex justify-between items-center">
                  <div>
                    <span className="font-medium text-gray-800">Table {request.table_number}</span>
                    <span className="ml-2 text-sm text-gray-600">{request.request_type}</span>
                  </div>
                  <span className="text-xs text-gray-500">
                    {new Date(request.received_at).toLocaleTimeString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Instructions */}
      <div className="bg-blue-50 rounded-lg p-4 mt-4">
        <h3 className="font-medium text-blue-800 mb-2">📱 How to Use</h3>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• Press buttons on Lumi cube to create requests</li>
          <li>• Tap "Complete" when you've handled the request</li>
          <li>• Dashboard refreshes automatically every 2 seconds</li>
        </ul>
      </div>
    </div>
  )
}