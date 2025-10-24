import { Card, CardContent, CardHeader, CardTitle } from "@/ui/components/card";
import { Badge } from "@/ui/components/badge";
import { Button } from "@/ui/components/button";
import { Video, Link2, Copy, Phone, PhoneOff, Mic, MicOff, VideoIcon, VideoOff, Users, FileUp, Clock } from "lucide-react";

export function TeleconsultationTab() {
    return (
        <div className="space-y-4">
            {/* Join Links */}
            <Card className="gap-0">
                <CardHeader className="pb-4">
                    <CardTitle className="text-base">Join Links</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                    {/* Doctor Link */}
                    <div className="p-3 border border-default rounded-md bg-blue-50/30">
                        <div className="flex items-start justify-between mb-2">
                            <div className="flex-1">
                                <div className="text-sm font-medium text-default mb-1">Doctor Join Link</div>
                                <div className="text-xs text-secondary font-mono break-all">
                                    https://clinic.example.com/call/appt-12345/doctor/abc123def456
                                </div>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <Button size="sm" variant="outline">
                                <Copy className="size-4" />
                                Copy Link
                            </Button>
                            <Button size="sm">
                                <Phone className="size-4" />
                                Join as Doctor
                            </Button>
                        </div>
                    </div>

                    {/* Patient Link */}
                    <div className="p-3 border border-default rounded-md">
                        <div className="flex items-start justify-between mb-2">
                            <div className="flex-1">
                                <div className="text-sm font-medium text-default mb-1">Patient Join Link</div>
                                <div className="text-xs text-secondary font-mono break-all">
                                    https://clinic.example.com/call/appt-12345/patient/xyz789ghi012
                                </div>
                            </div>
                        </div>
                        <Button size="sm" variant="outline">
                            <Copy className="size-4" />
                            Copy Link
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Waiting Room Status */}
            <Card className="gap-0">
                <CardHeader className="pb-4">
                    <CardTitle className="text-base">Waiting Room</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 border border-default rounded-md">
                            <div className="flex items-center gap-3">
                                <div className="size-10 rounded-full bg-blue-100 flex items-center justify-center">
                                    <Video className="size-5 text-blue-600" />
                                </div>
                                <div>
                                    <div className="text-sm font-medium text-default">Dr. Priya Sharma</div>
                                    <div className="text-xs text-secondary">Not joined yet</div>
                                </div>
                            </div>
                            <Badge variant="outline" className="bg-gray-50 text-gray-700 border-gray-200">
                                Waiting
                            </Badge>
                        </div>

                        <div className="flex items-center justify-between p-3 border border-default rounded-md">
                            <div className="flex items-center gap-3">
                                <div className="size-10 rounded-full bg-emerald-100 flex items-center justify-center">
                                    <Video className="size-5 text-emerald-600" />
                                </div>
                                <div>
                                    <div className="text-sm font-medium text-default">Rajesh Kumar</div>
                                    <div className="text-xs text-secondary">Joined 2 minutes ago</div>
                                </div>
                            </div>
                            <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">
                                In Waiting Room
                            </Badge>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Call Controls (When Ongoing) */}
            <Card className="gap-0">
                <CardHeader className="pb-4">
                    <CardTitle className="text-base flex items-center justify-between">
                        <span>Call Controls</span>
                        <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                            Not Started
                        </Badge>
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-sm text-secondary text-center py-8">
                        Call controls will be available once the consultation starts
                    </div>
                </CardContent>
            </Card>

            {/* Call Controls - Active State (Commented for reference) */}
            {/* <Card className="gap-0">
                <CardHeader className="pb-4">
                    <CardTitle className="text-base flex items-center justify-between">
                        <span>Active Call</span>
                        <div className="flex items-center gap-2">
                            <Clock className="size-4 text-secondary" />
                            <span className="text-sm font-medium text-default">15:32</span>
                        </div>
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                        <Button size="sm" variant="outline">
                            <MicOff className="size-4" />
                            Mute
                        </Button>
                        <Button size="sm" variant="outline">
                            <VideoOff className="size-4" />
                            Turn Off Video
                        </Button>
                        <Button size="sm" variant="outline">
                            <Users className="size-4" />
                            Add Participant
                        </Button>
                        <Button size="sm" variant="outline">
                            <FileUp className="size-4" />
                            Share Files
                        </Button>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-red-50 border border-red-200 rounded-md">
                        <div className="text-sm font-medium text-red-900">Recording: Active</div>
                        <Button size="sm" variant="outline" className="text-red-700 border-red-300">
                            <PhoneOff className="size-4" />
                            End Call
                        </Button>
                    </div>
                </CardContent>
            </Card> */}

            {/* Technical Details */}
            <Card className="gap-0">
                <CardHeader className="pb-4">
                    <CardTitle className="text-base">Technical Information</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                            <span className="text-secondary">Session ID</span>
                            <span className="font-mono text-default">sess-2024-03-15-abc123</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-secondary">Room Created</span>
                            <span className="text-default">Mar 15, 2024 at 9:30 AM</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-secondary">Expires</span>
                            <span className="text-default">Mar 15, 2024 at 11:00 AM</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-secondary">Max Duration</span>
                            <span className="text-default">30 minutes</span>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
