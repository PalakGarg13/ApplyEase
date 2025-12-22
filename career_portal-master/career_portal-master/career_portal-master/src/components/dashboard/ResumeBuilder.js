/* eslint-disable no-unused-vars */
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { motion } from 'framer-motion';
import { PDFDownloadLink } from '@react-pdf/renderer';
import ResumePDF from './ResumePDF';
import ResumeATSAnalyzer from './ResumeATSAnalyzer';
import { resumeApi } from '../../services/resumeApi';

export default function ResumeBuilder() {
  const { user } = useAuth();
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState(null);
  const [activeTab, setActiveTab] = useState('builder');
  const loadedRef = useRef(false);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });

  const userId = user?.id ?? user?.email ?? 'anonymous';

  const loadResume = useCallback(async () => {
    try {
      const resp = await resumeApi.get(userId);
      const resumeData = resp?.data || null;
      const normalized = resumeData ? {
        personalInfo: {
          name: resumeData.personalInfo?.name || '',
          email: resumeData.personalInfo?.email || '',
          phone: resumeData.personalInfo?.phone || '',
          location: resumeData.personalInfo?.location || '',
          linkedin: resumeData.personalInfo?.linkedin || '',
          github: resumeData.personalInfo?.github || ''
        },
        introduction: resumeData.introduction || '',
        skillsSections: {
          programmingLanguages: resumeData.skillsSections?.programmingLanguages || '',
          webDevelopment: resumeData.skillsSections?.webDevelopment || '',
          coreConcepts: resumeData.skillsSections?.coreConcepts || '',
          softSkills: resumeData.skillsSections?.softSkills || ''
        },
        education: resumeData.education || [],
        experience: resumeData.experience || [],
        projects: resumeData.projects || [],
        certifications: resumeData.certifications || [],
        skills: Array.isArray(resumeData.skills) ? resumeData.skills : (resumeData.skills ? [resumeData.skills] : [])
      } : null;

      setResume(normalized || {
        personalInfo: {
          name: '',
          email: '',
          phone: '',
          location: '',
          linkedin: '',
          github: ''
        },
        introduction: '',
        skillsSections: {
          programmingLanguages: '',
          webDevelopment: '',
          coreConcepts: '',
          softSkills: ''
        },
        education: [],
        experience: [],
        projects: [],
        certifications: [],
        skills: []
      });
      setLoading(false);
      loadedRef.current = true;
    } catch (error) {
      console.error('Error loading resume:', error);
      setResume({
        personalInfo: {
          name: '',
          email: '',
          phone: '',
          location: '',
          linkedin: '',
          github: ''
        },
        introduction: '',
        skillsSections: {
          programmingLanguages: '',
          webDevelopment: '',
          coreConcepts: '',
          softSkills: ''
        },
        education: [],
        experience: [],
        projects: [],
        certifications: [],
        skills: []
      });
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (userId) {
      loadResume();
    }
  }, [userId, loadResume]);

  const showLoader = !resume || loading;

  const handleSave = useCallback(async () => {
    if (!userId || saving) return;
    setSaving(true);
    try {
      // Ensure all required fields exist
      const resumeToSave = {
        personalInfo: {
          name: resume.personalInfo?.name || '',
          email: resume.personalInfo?.email || '',
          phone: resume.personalInfo?.phone || '',
          location: resume.personalInfo?.location || '',
          linkedin: resume.personalInfo?.linkedin || '',
          github: resume.personalInfo?.github || ''
        },
        introduction: resume.introduction || '',
        skillsSections: {
          programmingLanguages: resume.skillsSections?.programmingLanguages || '',
          webDevelopment: resume.skillsSections?.webDevelopment || '',
          coreConcepts: resume.skillsSections?.coreConcepts || '',
          softSkills: resume.skillsSections?.softSkills || ''
        },
        education: resume.education || [],
        experience: resume.experience || [],
        projects: resume.projects || [],
        certifications: resume.certifications || [],
        skills: resume.skills || []
      };
      
      await resumeApi.save(userId, resumeToSave);
      setLastSavedAt(new Date());
      setToast({ visible: true, message: 'Resume saved successfully', type: 'success' });
      try {
        window.dispatchEvent(new CustomEvent('cp:dataChanged', { detail: { type: 'resume' } }));
      } catch (_) {
        // no-op
      }
    } catch (error) {
      console.error('Error saving resume:', error);
      setToast({ visible: true, message: 'Failed to save resume', type: 'error' });
    }
    setSaving(false);
  }, [userId, saving, resume]);

  // Autosave with debounce when resume changes (after initial load)
  useEffect(() => {
    if (!loadedRef.current) return;
    if (!resume) return;
    const t = setTimeout(() => {
      handleSave();
    }, 1000); // 1s debounce
    return () => clearTimeout(t);
  }, [resume, userId, handleSave]);

  if (showLoader) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  const addEducation = () => {
    setResume(prev => ({
      ...prev,
      education: [...prev.education, {
        school: '',
        degree: '',
        field: '',
        startDate: '',
        endDate: '',
        gpa: ''
      }]
    }));
  };

  const addExperience = () => {
    setResume(prev => ({
      ...prev,
      experience: [...prev.experience, {
        company: '',
        position: '',
        location: '',
        startDate: '',
        endDate: '',
        description: ''
      }]
    }));
  };

  const addProject = () => {
    setResume(prev => ({
      ...prev,
      projects: [...prev.projects, {
        name: '',
        description: '',
        technologies: '',
        link: ''
      }]
    }));
  };

  const addSkill = () => {
    setResume(prev => ({
      ...prev,
      skills: [...(prev.skills || []), '']
    }));
  };

  const addCertification = () => {
    setResume(prev => ({
      ...prev,
      certifications: [...(prev.certifications || []), '']
    }));
  };

  const handleCertificationChange = (index, value) => {
    setResume(prev => ({
      ...prev,
      certifications: [...(prev.certifications || [])].map((c, i) => (i === index ? value : c))
    }));
  };

  const handleSkillChange = (index, value) => {
    setResume(prev => ({
      ...prev,
      skills: [...(prev.skills || [])].map((skill, i) => 
        i === index ? value : skill
      )
    }));
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      {toast.visible && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-lg shadow-md border ${toast.type === 'success' ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'}`}
             onAnimationEnd={() => { /* no-op */ }}>
          <div className="flex items-center gap-2">
            <span className="font-medium">{toast.type === 'success' ? 'Success' : 'Error'}:</span>
            <span>{toast.message}</span>
            <button className="ml-2 text-slate-500 hover:text-slate-700" onClick={() => setToast(t => ({ ...t, visible: false }))}>×</button>
          </div>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="bg-white rounded-2xl shadow-md p-6">
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
          <button
            onClick={() => setActiveTab('builder')}
            className={`flex-1 py-2 px-4 rounded-md font-medium transition-colors ${
              activeTab === 'builder'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Resume Builder
          </button>
          <button
            onClick={() => setActiveTab('ats-analyzer')}
            className={`flex-1 py-2 px-4 rounded-md font-medium transition-colors ${
              activeTab === 'ats-analyzer'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            ATS Analyzer
          </button>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'ats-analyzer' ? (
        <ResumeATSAnalyzer />
      ) : (
        <>
          {/* Download PDF Button */}
          <motion.section
            initial={{ y: 20 }}
            animate={{ y: 0 }}
            className="bg-white rounded-2xl shadow-md p-6 mb-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-slate-800 mb-2">Download ATS-Friendly Resume</h2>
                <p className="text-slate-600">Generate a professional ATS-optimized PDF version of your resume</p>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-3 justify-end">
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-60"
                  >
                    {saving ? 'Saving...' : 'Save'}
                  </button>
                  {resume && (
                    <PDFDownloadLink
                      document={<ResumePDF resume={resume} />}
                      fileName={`${resume.personalInfo?.name?.split(' ')[0] || 'Resume'}_${new Date().toISOString().split('T')[0]}.pdf`}
                      className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:bg-gray-400"
                    >
                      {({ blob, url, loading, error }) => {
                        if (error) {
                          console.error('PDF generation error:', error);
                          return 'Error generating PDF';
                        }
                        if (loading) {
                          return 'Generating...';
                        }
                        return 'Download ATS PDF';
                      }}
                    </PDFDownloadLink>
                  )}
                </div>
                <div className="mt-2 text-sm text-slate-500">
                  {saving ? 'Saving…' : (lastSavedAt ? `Saved at ${lastSavedAt.toLocaleTimeString()}` : 'Not saved yet')}
                </div>
              </div>
            </div>
          </motion.section>

      <motion.section
        initial={{ y: 20 }}
        animate={{ y: 0 }}
        className="bg-white rounded-2xl shadow-md p-6"
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-slate-800">Certifications</h2>
          <button
            onClick={addCertification}
            className="px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
          >
            Add Certification
          </button>
        </div>
        <div className="grid grid-cols-1 gap-4">
          {(resume.certifications || []).map((cert, index) => (
            <input
              key={`cert-${index}`}
              type="text"
              placeholder="e.g., Cybersecurity Essentials – Cisco Networking Academy"
              className="input-field"
              value={cert}
              onChange={e => handleCertificationChange(index, e.target.value)}
            />
          ))}
        </div>
      </motion.section>

      <motion.section
        initial={{ y: 20 }}
        animate={{ y: 0 }}
        className="bg-white rounded-2xl shadow-md p-6"
      >
        <h2 className="text-xl font-semibold text-slate-800 mb-4">Personal Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Full Name"
            className="input-field"
            value={resume.personalInfo.name}
            onChange={e => setResume(prev => ({
              ...prev,
              personalInfo: { ...prev.personalInfo, name: e.target.value }
            }))}
          />
          <input
            type="email"
            placeholder="Email"
            className="input-field"
            value={resume.personalInfo.email}
            onChange={e => setResume(prev => ({
              ...prev,
              personalInfo: { ...prev.personalInfo, email: e.target.value }
            }))}
          />
          <input
            type="tel"
            placeholder="Phone"
            className="input-field"
            value={resume.personalInfo.phone}
            onChange={e => setResume(prev => ({
              ...prev,
              personalInfo: { ...prev.personalInfo, phone: e.target.value }
            }))}
          />
          <input
            type="text"
            placeholder="Location"
            className="input-field"
            value={resume.personalInfo.location}
            onChange={e => setResume(prev => ({
              ...prev,
              personalInfo: { ...prev.personalInfo, location: e.target.value }
            }))}
          />
          <input
            type="url"
            placeholder="LinkedIn URL"
            className="input-field"
            value={resume.personalInfo.linkedin}
            onChange={e => setResume(prev => ({
              ...prev,
              personalInfo: { ...prev.personalInfo, linkedin: e.target.value }
            }))}
          />
          <input
            type="url"
            placeholder="GitHub URL"
            className="input-field"
            value={resume.personalInfo.github}
            onChange={e => setResume(prev => ({
              ...prev,
              personalInfo: { ...prev.personalInfo, github: e.target.value }
            }))}
          />
        </div>
      </motion.section>

      <motion.section
        initial={{ y: 20 }}
        animate={{ y: 0 }}
        className="bg-white rounded-2xl shadow-md p-6"
      >
        <h2 className="text-xl font-semibold text-slate-800 mb-4">Introduction</h2>
        <textarea
          placeholder="Write a 2-3 line introduction/summary"
          className="input-field"
          rows="4"
          value={resume.introduction || ''}
          onChange={e => setResume(prev => ({ ...prev, introduction: e.target.value }))}
        />
      </motion.section>

      <motion.section
        initial={{ y: 20 }}
        animate={{ y: 0 }}
        className="bg-white rounded-2xl shadow-md p-6"
      >
        <h2 className="text-xl font-semibold text-slate-800 mb-4">Skills</h2>
        <div className="grid grid-cols-1 gap-4">
          <input
            type="text"
            placeholder="Programming Languages (e.g., Java, C, C++, Python)"
            className="input-field"
            value={resume.skillsSections?.programmingLanguages || ''}
            onChange={e => setResume(prev => ({
              ...prev,
              skillsSections: { ...(prev.skillsSections || {}), programmingLanguages: e.target.value }
            }))}
          />
          <input
            type="text"
            placeholder="Web Development (e.g., HTML, CSS, JavaScript, React, Node.js, SQL)"
            className="input-field"
            value={resume.skillsSections?.webDevelopment || ''}
            onChange={e => setResume(prev => ({
              ...prev,
              skillsSections: { ...(prev.skillsSections || {}), webDevelopment: e.target.value }
            }))}
          />
          <input
            type="text"
            placeholder="Core Computer Science Concepts (e.g., OS, CN, DBMS, OOP, System Design)"
            className="input-field"
            value={resume.skillsSections?.coreConcepts || ''}
            onChange={e => setResume(prev => ({
              ...prev,
              skillsSections: { ...(prev.skillsSections || {}), coreConcepts: e.target.value }
            }))}
          />
          <input
            type="text"
            placeholder="Soft Skills (e.g., Problem Solving, Communication, Teamwork)"
            className="input-field"
            value={resume.skillsSections?.softSkills || ''}
            onChange={e => setResume(prev => ({
              ...prev,
              skillsSections: { ...(prev.skillsSections || {}), softSkills: e.target.value }
            }))}
          />
        </div>
      </motion.section>

      {/* Education */}
      <motion.section 
        initial={{ y: 20 }}
        animate={{ y: 0 }}
        className="bg-white rounded-2xl shadow-md p-6"
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-slate-800">Education</h2>
          <button
            onClick={addEducation}
            className="px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
          >
            Add Education
          </button>
        </div>
        {resume.education.map((edu, index) => (
          <div key={index} className="mb-6 last:mb-0">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="School/University"
                className="input-field"
                value={edu.school}
                onChange={e => {
                  const newEducation = [...resume.education];
                  newEducation[index] = { ...edu, school: e.target.value };
                  setResume(prev => ({ ...prev, education: newEducation }));
                }}
              />
              <input
                type="text"
                placeholder="Degree"
                className="input-field"
                value={edu.degree}
                onChange={e => {
                  const newEducation = [...resume.education];
                  newEducation[index] = { ...edu, degree: e.target.value };
                  setResume(prev => ({ ...prev, education: newEducation }));
                }}
              />
              <input
                type="text"
                placeholder="Field of Study"
                className="input-field"
                value={edu.field}
                onChange={e => {
                  const newEducation = [...resume.education];
                  newEducation[index] = { ...edu, field: e.target.value };
                  setResume(prev => ({ ...prev, education: newEducation }));
                }}
              />
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="month"
                  placeholder="Start Date"
                  className="input-field"
                  value={edu.startDate}
                  onChange={e => {
                    const newEducation = [...resume.education];
                    newEducation[index] = { ...edu, startDate: e.target.value };
                    setResume(prev => ({ ...prev, education: newEducation }));
                  }}
                />
                <input
                  type="month"
                  placeholder="End Date"
                  className="input-field"
                  value={edu.endDate}
                  onChange={e => {
                    const newEducation = [...resume.education];
                    newEducation[index] = { ...edu, endDate: e.target.value };
                    setResume(prev => ({ ...prev, education: newEducation }));
                  }}
                />
              </div>
            </div>
          </div>
        ))}
      </motion.section>

      {/* Experience */}
      <motion.section 
        initial={{ y: 20 }}
        animate={{ y: 0 }}
        className="bg-white rounded-2xl shadow-md p-6"
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-slate-800">Experience</h2>
          <button
            onClick={addExperience}
            className="px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
          >
            Add Experience
          </button>
        </div>
        {resume.experience.map((exp, index) => (
          <div key={index} className="mb-6 last:mb-0">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Company"
                className="input-field"
                value={exp.company}
                onChange={e => {
                  const newExperience = [...resume.experience];
                  newExperience[index] = { ...exp, company: e.target.value };
                  setResume(prev => ({ ...prev, experience: newExperience }));
                }}
              />
              <input
                type="text"
                placeholder="Position"
                className="input-field"
                value={exp.position}
                onChange={e => {
                  const newExperience = [...resume.experience];
                  newExperience[index] = { ...exp, position: e.target.value };
                  setResume(prev => ({ ...prev, experience: newExperience }));
                }}
              />
              <input
                type="text"
                placeholder="Location"
                className="input-field"
                value={exp.location}
                onChange={e => {
                  const newExperience = [...resume.experience];
                  newExperience[index] = { ...exp, location: e.target.value };
                  setResume(prev => ({ ...prev, experience: newExperience }));
                }}
              />
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="month"
                  placeholder="Start Date"
                  className="input-field"
                  value={exp.startDate}
                  onChange={e => {
                    const newExperience = [...resume.experience];
                    newExperience[index] = { ...exp, startDate: e.target.value };
                    setResume(prev => ({ ...prev, experience: newExperience }));
                  }}
                />
                <input
                  type="month"
                  placeholder="End Date"
                  className="input-field"
                  value={exp.endDate}
                  onChange={e => {
                    const newExperience = [...resume.experience];
                    newExperience[index] = { ...exp, endDate: e.target.value };
                    setResume(prev => ({ ...prev, experience: newExperience }));
                  }}
                />
              </div>
              <textarea
                placeholder="Description"
                className="input-field md:col-span-2"
                rows="3"
                value={exp.description}
                onChange={e => {
                  const newExperience = [...resume.experience];
                  newExperience[index] = { ...exp, description: e.target.value };
                  setResume(prev => ({ ...prev, experience: newExperience }));
                }}
              />
            </div>
          </div>
        ))}
      </motion.section>

      {/* Skills */}
      <motion.section
        initial={{ y: 20 }}
        animate={{ y: 0 }}
        className="bg-white rounded-2xl shadow-md p-6"
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-slate-800">Skills</h2>
          <button
            onClick={addSkill}
            className="px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
          >
            Add Skill
          </button>
        </div>
        <div className="grid grid-cols-1 gap-4">
          {(resume.skills || []).map((skill, index) => (
            <div key={`skill-${index}`} className="flex items-center gap-4">
              <input
                type="text"
                placeholder="Enter skill (e.g., JavaScript, React, Node.js)"
                className="input-field flex-1"
                value={skill}
                onChange={e => handleSkillChange(index, e.target.value)}
              />
            </div>
          ))}
        </div>
      </motion.section>

      {/* Projects */}
      <motion.section 
        initial={{ y: 20 }}
        animate={{ y: 0 }}
        className="bg-white rounded-2xl shadow-md p-6"
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-slate-800">Projects</h2>
          <button
            onClick={addProject}
            className="px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
          >
            Add Project
          </button>
        </div>
        {resume.projects.map((project, index) => (
          <div key={index} className="mb-6 last:mb-0">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Project Name"
                className="input-field"
                value={project.name}
                onChange={e => {
                  const newProjects = [...resume.projects];
                  newProjects[index] = { ...project, name: e.target.value };
                  setResume(prev => ({ ...prev, projects: newProjects }));
                }}
              />
              <input
                type="url"
                placeholder="Project Link"
                className="input-field"
                value={project.link}
                onChange={e => {
                  const newProjects = [...resume.projects];
                  newProjects[index] = { ...project, link: e.target.value };
                  setResume(prev => ({ ...prev, projects: newProjects }));
                }}
              />
              <input
                type="text"
                placeholder="Technologies Used"
                className="input-field md:col-span-2"
                value={project.technologies}
                onChange={e => {
                  const newProjects = [...resume.projects];
                  newProjects[index] = { ...project, technologies: e.target.value };
                  setResume(prev => ({ ...prev, projects: newProjects }));
                }}
              />
              <textarea
                placeholder="Project Description"
                className="input-field md:col-span-2"
                rows="3"
                value={project.description}
                onChange={e => {
                  const newProjects = [...resume.projects];
                  newProjects[index] = { ...project, description: e.target.value };
                  setResume(prev => ({ ...prev, projects: newProjects }));
                }}
              />
            </div>
          </div>
        ))}
      </motion.section>

        </>
      )}

    </motion.div>
  );
}
