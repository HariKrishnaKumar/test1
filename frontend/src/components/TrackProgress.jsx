import React from 'react'

const TrackProgress = ({ orderData, onClose }) => {

    const statuses = [
        { status: 'Order Placed', emoji: '📦', value: 0 },
        { status: 'Packing', emoji: '⚙️', value: 1 },
        { status: 'Shipped', emoji: '🚚', value: 2 },
        { status: 'Out for delivery', emoji: '🛵', value: 3 },
        { status: 'Delivered', emoji: '✅', value: 4 },
    ];
    
    // Map order status string to a numeric value for progress
    const currentStatusValue = statuses.find(s => s.status === orderData.status)?.value || 0;

    return (
        <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'>
            <div className='bg-white rounded-lg p-8 w-11/12 md:w-2/3 lg:w-1/2 relative'>
                <button onClick={onClose} className='absolute top-2 right-2 text-xl font-bold'>&times;</button>
                <h3 className='text-lg font-bold mb-6 text-center'>Order Tracking</h3>
                
                <div className='relative flex items-center justify-between my-12'>
                    {statuses.map((s, index) => (
                        <React.Fragment key={index}>
                            <div className='flex flex-col items-center relative z-10'>
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-colors duration-500 ${currentStatusValue >= s.value ? 'bg-green-500 text-white' : 'bg-gray-300 text-gray-700'}`}>
                                    {s.emoji}
                                </div>
                                <p className='text-xs mt-2 text-center w-20'>{s.status}</p>
                            </div>
                            {index < statuses.length - 1 && (
                                <div className={`flex-1 h-1 transition-all duration-500 ${currentStatusValue > s.value ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                            )}
                        </React.Fragment>
                    ))}
                </div>

                <div className='text-center mt-8 text-sm'>
                    <p>Current Status: <b>{orderData.status}</b></p>
                </div>
            </div>
        </div>
    );
}

export default TrackProgress;