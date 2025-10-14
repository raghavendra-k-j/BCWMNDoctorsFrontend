import React from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/ui/components/dialog'
import { Button } from '@/ui/components/button'
import { X } from 'lucide-react'

interface EmailPreviewModalProps {
  isOpen: boolean
  onClose: () => void
  templateData: {
    subject: string
    body: string
  }
}

const EmailPreviewModal: React.FC<EmailPreviewModalProps> = ({
  isOpen,
  onClose,
  templateData
}) => {
  // Replace placeholders with sample data
  const sampleData: Record<string, string> = {
    '{{user_name}}': 'John Doe',
    '{{date}}': new Date().toLocaleDateString(),
    '{{time}}': new Date().toLocaleTimeString(),
    '{{appointment_date}}': 'October 13, 2025',
    '{{clinic_name}}': 'HealthPlus Clinic',
    '{{doctor_name}}': 'Dr. Sarah Johnson',
    '{{reset_link}}': 'https://example.com/reset-password?token=abc123',
    '{{verification_code}}': '123456'
  }

  const renderPreview = () => {
    let renderedBody = templateData.body
    Object.entries(sampleData).forEach(([placeholder, value]) => {
      renderedBody = renderedBody.replace(new RegExp(placeholder, 'g'), value)
    })
    return renderedBody
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>Email Preview</span>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </DialogTitle>
        </DialogHeader>
        
        <div className="overflow-y-auto">
          {/* Email Header */}
          <div className="border-b pb-4 mb-4">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-muted-foreground">To: john.doe@example.com</p>
                <p className="text-sm text-muted-foreground">From: noreply@clinicmgmt.com</p>
              </div>
            </div>
            <h2 className="text-lg font-semibold mt-2">{templateData.subject}</h2>
          </div>

          {/* Email Body */}
          <div 
            className="prose max-w-none"
            dangerouslySetInnerHTML={{ __html: renderPreview() }}
          />

          {/* Email Footer */}
          <div className="border-t pt-4 mt-6 text-sm text-muted-foreground">
            <p>This is an automated email. Please do not reply to this message.</p>
            <p>© 2024 Clinic Management System. All rights reserved.</p>
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t">
          <Button onClick={onClose}>
            Close Preview
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default EmailPreviewModal