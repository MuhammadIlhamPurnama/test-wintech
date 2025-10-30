'use client'
import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'

// Reusable Image Card Component
interface ImageCardProps {
  name: string
  url: string
}

interface IPicture {
  id: number
  name: string
  url: string
  updatedAt: Date
  createdAt: Date
}

interface IPagination {
  currentPage: number
  totalPages: number
  totalItems: number
  itemsPerPage: number
  hasNextPage: boolean
  hasPreviousPage: boolean
}

const ImageCard: React.FC<ImageCardProps> = ({ name, url }) => {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <div 
      className="relative bg-white rounded-lg shadow-md overflow-hidden cursor-pointer transition-transform hover:scale-105"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="aspect-[4/3] relative">
        <Image
          src={url}
          alt={name}
          fill
          className="object-cover"
          unoptimized
        />
        {/* Overlay on hover */}
        {isHovered && (
          <div className="absolute inset-0 bg-black/50 bg-opacity-70 flex flex-col items-center justify-center p-4 transition-opacity">
            <p className="text-white font-semibold text-lg mb-2">{name}</p>
            <p className="text-gray-300 text-sm text-center break-all">{url}</p>
          </div>
        )}
      </div>
    </div>
  )
}

const PicturesPage = () => {
  const [pictures, setPictures] = useState<IPicture[]>([])
  const [pagination, setPagination] = useState<IPagination>({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 10,
    hasNextPage: false,
    hasPreviousPage: false
  })
  const [isLoading, setIsLoading] = useState(false)

  const fetchData = async (page: number) => {
    try {
      setIsLoading(true)
      const resp = await fetch(`http://127.0.0.1:3000/pictures?page=${page}`)
      const data = await resp.json()
      
      setPictures(data.data)
      setPagination(data.pagination)
    } catch (error) {
      console.error('Error fetching pictures:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchData(1)
  }, [])

  const handlePageChange = (newPage: number) => {
    fetchData(newPage)
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const renderPageNumbers = () => {
    const pages = []
    const maxVisiblePages = 5
    let startPage = Math.max(1, pagination.currentPage - Math.floor(maxVisiblePages / 2))
    let endPage = Math.min(pagination.totalPages, startPage + maxVisiblePages - 1)

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1)
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <button
          key={i}
          onClick={() => handlePageChange(i)}
          className={`px-4 py-2 rounded-lg font-medium transition-colors cursor-pointer ${
            i === pagination.currentPage
              ? 'bg-black text-white'
              : 'bg-white text-gray-700 hover:bg-gray-100'
          }`}
        >
          {i}
        </button>
      )
    }
    return pages
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center h-16">
            <div className="flex items-center space-x-8">
              <h1 className="text-xl font-bold text-gray-900">Picture Gallery</h1>
              <div className="flex space-x-4">
                <Link href="/" className="text-gray-600 hover:text-gray-900 px-3 py-2 text-sm font-medium">
                  Home
                </Link>
                <Link href="/pictures" className="text-gray-900 hover:text-gray-600 px-3 py-2 text-sm font-medium">
                  Pictures
                </Link>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-4xl font-bold text-gray-900 text-center mb-12">
          Picture Gallery
        </h1>

        {/* Loading State */}
        {isLoading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
          </div>
        ) : (
          <>
            {/* Image Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 mb-12">
              {pictures.map((picture) => (
                <ImageCard
                  key={picture.id}
                  name={picture.name}
                  url={picture.url}
                />
              ))}
            </div>

            {/* Pagination Controls */}
            <div className="flex flex-col items-center gap-4">
              {/* Page Info */}
              <p className="text-gray-600 text-sm">
                Showing {((pagination.currentPage - 1) * pagination.itemsPerPage) + 1} to{' '}
                {Math.min(pagination.currentPage * pagination.itemsPerPage, pagination.totalItems)} of{' '}
                {pagination.totalItems} pictures
              </p>

              {/* Pagination Buttons */}
              <div className="flex items-center gap-2">
                {/* Previous Button */}
                <button
                  onClick={() => handlePageChange(pagination.currentPage - 1)}
                  disabled={!pagination.hasPreviousPage}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors cursor-pointer ${
                    pagination.hasPreviousPage
                      ? 'bg-white text-gray-700 hover:bg-gray-100'
                      : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  Previous
                </button>

                {/* Page Numbers */}
                {renderPageNumbers()}

                {/* Next Button */}
                <button
                  onClick={() => handlePageChange(pagination.currentPage + 1)}
                  disabled={!pagination.hasNextPage}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors cursor-pointer ${
                    pagination.hasNextPage
                      ? 'bg-white text-gray-700 hover:bg-gray-100'
                      : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  )
}

export default PicturesPage