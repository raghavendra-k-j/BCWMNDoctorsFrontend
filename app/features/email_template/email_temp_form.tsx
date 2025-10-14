import React, { useState } from 'react'
import { Button } from '@/ui/components/button'
import { Input } from '@/ui/components/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/ui/components/select'
import { Label } from '@/ui/components/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/ui/components/card'
import { Badge } from '@/ui/components/badge'
import { Eye, Save, X } from 'lucide-react'

interface EmailTemplateFormData {
  useCase: string
  subject: string
  body: string
  status: 'active' | 'inactive'
}

interface EmailTemplateFormProps {
  template?: EmailTemplateFormData
  onSave: (data: EmailTemplateFormData) => void
  onCancel: () => void
  onPreview: (data: EmailTemplateFormData) => void
  mode: 'add' | 'edit'
}

const placeholders = [
  '{{user_name}}',
  '{{date}}',
  '{{time}}',
  '{{appointment_date}}',
  '{{clinic_name}}',
  '{{doctor_name}}',
  '{{reset_link}}',
  '{{verification_code}}'
]

const useCaseOptions = [
  { value: 'registration', label: 'Registration' },
  { value: 'appointment', label: 'Appointment' },
  { value: 'password_reset', label: 'Password Reset' },
  { value: 'billing', label: 'Billing' },
  { value: 'newsletter', label: 'Newsletter' }
]

const EmailTemplateForm: React.FC<EmailTemplateFormProps> = ({
  template,
  onSave,
  onCancel,
  onPreview,
  mode
}) => {
  const [formData, setFormData] = useState<EmailTemplateFormData>({
    useCase: template?.useCase || '',
    subject: template?.subject || '',
    body: template?.body || '',
    status: template?.status || 'active'
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData)
  }

  const insertPlaceholder = (placeholder: string) => {
    const textarea = document.getElementById('email-body') as HTMLTextAreaElement
    if (!textarea) return

    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const newBody = formData.body.substring(0, start) + placeholder + formData.body.substring(end)
    
    setFormData(prev => ({
      ...prev,
      body: newBody
    }))

    // Focus back to textarea and set cursor position
    setTimeout(() => {
      textarea.focus()
      textarea.setSelectionRange(start + placeholder.length, start + placeholder.length)
    }, 0)
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            {mode === 'add' ? 'Add New Template' : 'Edit Template'}
          </h1>
          <p className="text-muted-foreground">
            {mode === 'add' 
              ? 'Create a new email template for your notifications' 
              : 'Update your email template'
            }
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Template Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-2">
                <Label htmlFor="useCase">Use Case *</Label>
                <Select 
                  value={formData.useCase} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, useCase: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select use case" />
                  </SelectTrigger>
                  <SelectContent>
                    {useCaseOptions.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="subject">Subject *</Label>
                <Input
                  id="subject"
                  value={formData.subject}
                  onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
                  placeholder="Enter email subject"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select 
                  value={formData.status} 
                  onValueChange={(value: 'active' | 'inactive') => 
                    setFormData(prev => ({ ...prev, status: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Email Body</span>
              <div className="text-sm font-normal text-muted-foreground">
                Available Placeholders
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Placeholders */}
            <div className="flex flex-wrap gap-2">
              {placeholders.map(placeholder => (
                <Badge
                  key={placeholder}
                  variant="secondary"
                  className="cursor-pointer hover:bg-gray-100"
                  onClick={() => insertPlaceholder(placeholder)}
                >
                  {placeholder}
                </Badge>
              ))}
            </div>

            {/* Email Body Editor */}
            <div className="space-y-2">
              <Label htmlFor="email-body">Body Content *</Label>
              <textarea
                id="email-body"
                value={formData.body}
                onChange={(e) => setFormData(prev => ({ ...prev, body: e.target.value }))}
                placeholder="Enter your email content. Use placeholders for dynamic content."
                className="w-full h-64 p-3 border rounded-md resize-vertical focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div className="text-sm text-muted-foreground">
              <p>Tips:</p>
              <ul className="list-disc list-inside space-y-1 mt-1">
                <li>Use HTML tags for formatting</li>
                <li>Click on placeholders to insert them into the content</li>
                <li>Preview your email before saving</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={onCancel}>
            <X className="h-4 w-4 mr-2" />
            Cancel
          </Button>
          <Button 
            type="button" 
            variant="outline"
            onClick={() => onPreview(formData)}
            disabled={!formData.body}
          >
            <Eye className="h-4 w-4 mr-2" />
            Preview Email
          </Button>
          <Button type="submit">
            <Save className="h-4 w-4 mr-2" />
            {mode === 'add' ? 'Save Template' : 'Update Template'}
          </Button>
        </div>
      </form>
    </div>
  )
}

export default EmailTemplateForm