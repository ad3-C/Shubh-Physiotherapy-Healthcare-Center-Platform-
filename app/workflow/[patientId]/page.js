'use client';
import { useState, useEffect } from 'react';
import { supabaseClient } from '@/lib/supabase';
import { useParams } from 'next/navigation';

const WORKFLOW_STAGES = [
  { id: 'consultation', name: 'Consultation', icon: '🩺' },
  { id: 'assessment', name: 'Assessment', icon: '📋' },
  { id: 'investigation', name: 'Investigation', icon: '🔬' },
  { id: 'diagnosis', name: 'Diagnosis', icon: '🎯' },
  { id: 'treatment', name: 'Treatment', icon: '💊' },
  { id: 'progress_plan', name: 'Progress Plan', icon: '📈' },
  { id: 'long_term_plan', name: 'Long-Term Plan', icon: '🗓️' },
  { id: 'discharge', name: 'Discharge', icon: '✅' },
  { id: 'follow_up', name: 'Follow-Up', icon: '📞' },
];

export default function WorkflowPage() {
  const params = useParams();
  const patientId = params.patientId;
  const [patient, setPatient] = useState(null);
  const [workflow, setWorkflow] = useState([]);

  useEffect(() => {
    if (patientId) fetchData();
  }, [patientId]);

  const fetchData = async () => {
    const { data: patientData } = await supabaseClient
      .from('patients')
      .select('*')
      .eq('id', patientId)
      .single();
    setPatient(patientData);

    const { data: workflowData } = await supabaseClient
      .from('treatment_workflow')
      .select('*')
      .eq('patient_id', patientId)
      .order('created_at', { ascending: true });
    setWorkflow(workflowData || []);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 py-12">
      <div className="max-w-4xl mx-auto">
        {patient && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
            <h2 className="text-2xl font-bold mb-4">Treatment Workflow</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Patient</p>
                <p className="font-semibold">{patient.full_name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Mobile</p>
                <p className="font-semibold">+91 {patient.mobile}</p>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold mb-6">SOP Workflow</h3>
          <div className="space-y-3">
            {WORKFLOW_STAGES.map((stage) => {
              const item = workflow.find(w => w.stage === stage.id);
              const isCompleted = item?.stage_status === 'completed';

              return (
                <div
                  key={stage.id}
                  className={`p-4 rounded-lg border-2 ${
                    isCompleted ? 'bg-green-50 border-green-500' : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className="text-3xl">{stage.icon}</div>
                    <div className="flex-1">
                      <h4 className="font-bold">{stage.name}</h4>
                    </div>
                    {isCompleted && (
                      <span className="bg-green-600 text-white px-3 py-1 rounded-full text-xs">
                        ✓ Done
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
