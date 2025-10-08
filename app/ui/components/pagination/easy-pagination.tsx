import React from "react"
import { Button } from "../button"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationEllipsis,
} from "./pagination"

interface EasyPaginationProps {
  totalPages: number
  currentPage: number
  pageSize?: number
  onPageChange: (page: number) => void
  className?: string
  size?: React.ComponentProps<typeof Button>["size"]
  activeButtonVariant?: React.ComponentProps<typeof Button>["variant"]
}

export function EasyPagination({
  totalPages,
  currentPage,
  onPageChange,
  className,
  size,
  activeButtonVariant = "default",
}: EasyPaginationProps) {
  const handlePageClick = (page: number) => (e: React.MouseEvent) => {
    e.preventDefault()
    if (page !== currentPage && page >= 1 && page <= totalPages) {
      onPageChange(page)
    }
  }

  const generatePageNumbers = () => {
    const pages = []
    const delta = 1

    if (1 < currentPage - delta) {
      pages.push(1)
      if (2 < currentPage - delta) {
        pages.push("...")
      }
    }

    for (
      let i = Math.max(1, currentPage - delta);
      i <= Math.min(totalPages, currentPage + delta);
      i++
    ) {
      pages.push(i)
    }

    if (totalPages > currentPage + delta) {
      if (totalPages - 1 > currentPage + delta) {
        pages.push("...")
      }
      pages.push(totalPages)
    }

    return pages
  }

  const pageNumbers = generatePageNumbers()

  return (
    <Pagination className={className}>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            href="#"
            onClick={handlePageClick(currentPage - 1)}
            size={size || "default"}
            className={
              currentPage === 1 ? "pointer-events-none opacity-50" : ""
            }
          />
        </PaginationItem>
        {pageNumbers.map((page, index) => (
          <PaginationItem key={index}>
            {page === "..." ? (
              <PaginationEllipsis />
            ) : (
              <PaginationLink
                href="#"
                isActive={page === currentPage}
                size={size || "icon"}
                variant={page === currentPage ? activeButtonVariant : "ghost"}
                onClick={handlePageClick(page as number)}
              >
                {page}
              </PaginationLink>
            )}
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationNext
            href="#"
            onClick={handlePageClick(currentPage + 1)}
            size={size || "default"}
            className={
              currentPage === totalPages ? "pointer-events-none opacity-50" : ""
            }
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}
