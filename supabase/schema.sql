-- ============================================
-- ENABLE EXTENSIONS
-- ============================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- OTP VERIFICATIONS TABLE
-- ============================================
CREATE TABLE otp_verifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  mobile TEXT NOT NULL,
  otp TEXT NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_otp_mobile ON otp_verifications(mobile);
CREATE INDEX idx_otp_expires ON otp_verifications(expires_at);

-- ============================================
-- PATIENTS TABLE
-- ============================================
CREATE TABLE patients (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  full_name TEXT NOT NULL,
  mobile VARCHAR(15) UNIQUE NOT NULL,
  mobile_verified BOOLEAN DEFAULT FALSE,
  reference_name TEXT,
  email TEXT,
  address TEXT,
  age INTEGER,
  gender TEXT CHECK (gender IN ('male', 'female', 'other')),
  medical_history JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_patients_mobile ON patients(mobile);
CREATE INDEX idx_patients_verified ON patients(mobile_verified);

-- ============================================
-- PRACTITIONERS TABLE
-- ============================================
CREATE TABLE practitioners (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  qualification TEXT NOT NULL DEFAULT 'BPT',
  specialization TEXT,
  registration_no TEXT UNIQUE NOT NULL,
  council_name TEXT NOT NULL DEFAULT 'Indian Association of Physiotherapists',
  year_of_registration INTEGER,
  is_active BOOLEAN DEFAULT TRUE,
  profile_image TEXT,
  bio TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert Default Practitioners
INSERT INTO practitioners (name, qualification, specialization, registration_no, council_name, year_of_registration, bio) VALUES

-- ============================================
-- CONSENTS TABLE
-- ============================================
CREATE TABLE consents (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
  treatment_consent BOOLEAN NOT NULL,
  research_consent BOOLEAN DEFAULT FALSE,
  medicolegal_accepted BOOLEAN NOT NULL,
  data_privacy_accepted BOOLEAN NOT NULL,
  telemedicine_consent BOOLEAN DEFAULT FALSE,
  signed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  ip_address TEXT,
  user_agent TEXT,
  consent_version TEXT DEFAULT '1.0'
);

CREATE INDEX idx_consents_patient ON consents(patient_id);

-- ============================================
-- SERVICES & PAYMENTS TABLE
-- ============================================
CREATE TABLE services (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
  practitioner_id UUID REFERENCES practitioners(id),
  service_type TEXT NOT NULL CHECK (service_type IN (
    'consultation', 'assessment', 'treatment_session', 
    'tele_consultation', 'long_term_plan', 'written_protocol',
    'home_visit', 'investigation'
  )),
  amount DECIMAL(10,2) NOT NULL,
  payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending', 'completed', 'failed', 'refunded')),
  razorpay_order_id TEXT,
  razorpay_payment_id TEXT,
  razorpay_signature TEXT,
  insurance_claim BOOLEAN DEFAULT FALSE,
  insurance_provider TEXT,
  insurance_policy_no TEXT,
  insurance_tpa TEXT,
  session_date TIMESTAMP WITH TIME ZONE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_services_patient ON services(patient_id);
CREATE INDEX idx_services_payment_status ON services(payment_status);
CREATE INDEX idx_services_razorpay_order ON services(razorpay_order_id);

-- ============================================
-- TREATMENT WORKFLOW TABLE
-- ============================================
CREATE TABLE treatment_workflow (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
  practitioner_id UUID REFERENCES practitioners(id),
  stage TEXT NOT NULL CHECK (stage IN (
    'consultation', 'assessment', 'investigation', 'diagnosis',
    'treatment', 'progress_plan', 'long_term_plan', 'discharge', 'follow_up'
  )),
  stage_status TEXT DEFAULT 'pending' CHECK (stage_status IN ('pending', 'in_progress', 'completed')),
  clinical_notes TEXT,
  outcome_measures TEXT,
  recommendations TEXT,
  next_steps TEXT,
  started_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_workflow_patient ON treatment_workflow(patient_id);
CREATE INDEX idx_workflow_stage ON treatment_workflow(stage);

-- ============================================
-- NOTIFICATIONS TABLE
-- ============================================
CREATE TABLE notifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('whatsapp', 'sms', 'email', 'in_app')),
  message TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'delivered', 'failed')),
  sent_at TIMESTAMP WITH TIME ZONE,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_notifications_patient ON notifications(patient_id);
CREATE INDEX idx_notifications_status ON notifications(status);

-- ============================================
-- AUDIT LOGS TABLE
-- ============================================
CREATE TABLE audit_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  table_name TEXT NOT NULL,
  record_id UUID,
  action TEXT NOT NULL CHECK (action IN ('INSERT', 'UPDATE', 'DELETE')),
  old_values JSONB,
  new_values JSONB,
  changed_by TEXT,
  changed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_audit_table ON audit_logs(table_name);
CREATE INDEX idx_audit_changed_at ON audit_logs(changed_at);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================
ALTER TABLE otp_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE practitioners ENABLE ROW LEVEL SECURITY;
ALTER TABLE consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE treatment_workflow ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- OTP: Service role only
CREATE POLICY "Service role manages OTP" ON otp_verifications
  FOR ALL USING (auth.role() = 'service_role');

-- Patients: Public insert, public read
CREATE POLICY "Public registration" ON patients
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Public read patients" ON patients
  FOR SELECT USING (true);

-- Practitioners: Public read
CREATE POLICY "Public practitioners" ON practitioners
  FOR SELECT USING (true);

-- Consents: Public insert and read
CREATE POLICY "Public consent insert" ON consents
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Public consent read" ON consents
  FOR SELECT USING (true);

-- Services: Public insert and read
CREATE POLICY "Public service insert" ON services
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Public service read" ON services
  FOR SELECT USING (true);

-- Workflow: Public insert and read
CREATE POLICY "Public workflow insert" ON treatment_workflow
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Public workflow read" ON treatment_workflow
  FOR SELECT USING (true);

-- Notifications: Service role only
CREATE POLICY "Service role notifications" ON notifications
  FOR ALL USING (auth.role() = 'service_role');

-- Audit logs: Service role only
CREATE POLICY "Service role audit" ON audit_logs
  FOR ALL USING (auth.role() = 'service_role');

-- ============================================
-- FUNCTIONS & TRIGGERS
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_patients_updated_at
  BEFORE UPDATE ON patients
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE OR REPLACE FUNCTION log_audit_changes()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO audit_logs (table_name, record_id, action, new_values, changed_by)
    VALUES (TG_TABLE_NAME, NEW.id, 'INSERT', to_jsonb(NEW), current_user);
  ELSIF TG_OP = 'UPDATE' THEN
    INSERT INTO audit_logs (table_name, record_id, action, old_values, new_values, changed_by)
    VALUES (TG_TABLE_NAME, NEW.id, 'UPDATE', to_jsonb(OLD), to_jsonb(NEW), current_user);
  ELSIF TG_OP = 'DELETE' THEN
    INSERT INTO audit_logs (table_name, record_id, action, old_values, changed_by)
    VALUES (TG_TABLE_NAME, OLD.id, 'DELETE', to_jsonb(OLD), current_user);
  END IF;
  RETURN NULL;
END;
$$ language 'plpgsql';

CREATE TRIGGER audit_patients
  AFTER INSERT OR UPDATE OR DELETE ON patients
  FOR EACH ROW EXECUTE FUNCTION log_audit_changes();

CREATE TRIGGER audit_consents
  AFTER INSERT OR UPDATE OR DELETE ON consents
  FOR EACH ROW EXECUTE FUNCTION log_audit_changes();

CREATE TRIGGER audit_services
  AFTER INSERT OR UPDATE OR DELETE ON services
  FOR EACH ROW EXECUTE FUNCTION log_audit_changes();
