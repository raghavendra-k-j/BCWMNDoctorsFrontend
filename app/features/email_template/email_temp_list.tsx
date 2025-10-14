import React, { useState } from 'react'
import { 
  Table, 
  TableHeader, 
  TableBody, 
  TableHead, 
  TableRow, 
  TableCell,
  TableLoading,
  TableEmpty
} from '@/ui/components/table'
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
  PaginationLink,
  PaginationEllipsis,
} from '@/ui/components/pagination'
import { Button } from '@/ui/components/button'
import { Badge } from '@/ui/components/badge'
import { 
  Edit, 
  Trash2, 
  Mail, 
  Search,
  Filter,
  Plus
} from 'lucide-react'
import { Input } from '@/ui/components/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/ui/components/select'

interface EmailTemplate {
  id: string
  useCase: string
  subject: string
  status: 'active' | 'inactive'
  lastModified: string
  createdBy: string
}

interface EmailTemplatesListProps {
  onAddTemplate: () => void
  onEditTemplate: (template: EmailTemplate) => void
  onDeleteTemplate: (template: EmailTemplate) => void
  onPreviewTemplate: (template: EmailTemplate) => void
}

const EmailTemplatesList: React.FC<EmailTemplatesListProps> = ({
  onAddTemplate,
  onEditTemplate,
  onDeleteTemplate,
  onPreviewTemplate
}) => {
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [useCaseFilter, setUseCaseFilter] = useState<string>('all')
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  // Mock data - replace with actual API call
  const mockTemplates: EmailTemplate[] = [
    {
      id: '1',
      useCase: 'registration',
      subject: 'Welcome to Our Platform',
      status: 'active',
      lastModified: '2024-01-15',
      createdBy: 'admin@example.com'
    },
    {
      id: '2',
      useCase: 'appointment',
      subject: 'Appointment Confirmation',
      status: 'active',
      lastModified: '2024-01-14',
      createdBy: 'admin@example.com'
    },
    {
      id: '3',
      useCase: 'password_reset',
      subject: 'Reset Your Password',
      status: 'inactive',
      lastModified: '2024-01-10',
      createdBy: 'admin@example.com'
    }
  ]

  const useCaseOptions = [
    { value: 'registration', label: 'Registration' },
    { value: 'appointment', label: 'Appointment' },
    { value: 'password_reset', label: 'Password Reset' },
    { value: 'billing', label: 'Billing' },
    { value: 'newsletter', label: 'Newsletter' }
  ]

  const statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' }
  ]

  const filteredTemplates = mockTemplates.filter(template => {
    const matchesSearch = template.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         template.useCase.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || template.status === statusFilter
    const matchesUseCase = useCaseFilter === 'all' || template.useCase === useCaseFilter
    
    return matchesSearch && matchesStatus && matchesUseCase
  })

  const totalPages = Math.ceil(filteredTemplates.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedTemplates = filteredTemplates.slice(startIndex, startIndex + itemsPerPage)

  const getUseCaseLabel = (useCase: string) => {
    return useCaseOptions.find(option => option.value === useCase)?.label || useCase
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Use Case</TableHead>
              <TableHead>Subject</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Last Modified</TableHead>
              <TableHead>Created By</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableLoading colSpan={6} />
          </TableBody>
        </Table>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Header and Filters */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold">Email Templates</h1>
          <p className="text-muted-foreground">Manage your email templates and notifications</p>
        </div>
        <Button onClick={onAddTemplate} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Add New Template
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <Input
            placeholder="Search templates..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-sm"
          />
        </div>
        <div className="flex gap-2">
          <Select value={useCaseFilter} onValueChange={setUseCaseFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Use Case" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Use Cases</SelectItem>
              {useCaseOptions.map(option => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              {statusOptions.map(option => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Use Case</TableHead>
              <TableHead>Subject</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Last Modified</TableHead>
              <TableHead>Created By</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedTemplates.length === 0 ? (
              <TableEmpty 
                colSpan={6}
                icon={<Mail className="h-8 w-8" />}
                message="No templates found"
                description={searchTerm || statusFilter !== 'all' || useCaseFilter !== 'all' 
                  ? "Try adjusting your search or filters" 
                  : "Get started by creating your first email template"
                }
              />
            ) : (
              paginatedTemplates.map((template) => (
                <TableRow key={template.id}>
                  <TableCell className="font-medium">
                    {getUseCaseLabel(template.useCase)}
                  </TableCell>
                  <TableCell>{template.subject}</TableCell>
                  <TableCell>
                    <Badge 
                      variant={template.status === 'active' ? 'default' : 'secondary'}
                      className={
                        template.status === 'active' 
                          ? 'bg-green-100 text-green-800 hover:bg-green-100' 
                          : 'bg-gray-100 text-gray-800 hover:bg-gray-100'
                      }
                    >
                      {template.status.charAt(0).toUpperCase() + template.status.slice(1)}
                    </Badge>
                  </TableCell>
                  <TableCell>{new Date(template.lastModified).toLocaleDateString()}</TableCell>
                  <TableCell>{template.createdBy}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onPreviewTemplate(template)}
                      >
                        <Mail className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onEditTemplate(template)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onDeleteTemplate(template)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious 
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                className={currentPage === 1 ? 'pointer-events-none opacity-50' : ''}
              />
            </PaginationItem>
            
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <PaginationItem key={page}>
                <PaginationLink
                  isActive={currentPage === page}
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </PaginationLink>
              </PaginationItem>
            ))}
            
            <PaginationItem>
              <PaginationNext 
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                className={currentPage === totalPages ? 'pointer-events-none opacity-50' : ''}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  )
}

export default EmailTemplatesList