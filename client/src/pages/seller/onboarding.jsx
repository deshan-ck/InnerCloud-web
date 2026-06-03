import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import axios from "axios";
import {
  UPDATE_FREELANCER_PROFILE_ROUTE,
  GET_MY_FREELANCER_PROFILE_ROUTE,
  CHECK_PORTFOLIO_COMPLETION_ROUTE,
} from "../../utils/constants";

const OnboardingPage = () => {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState(null);
  const [completionData, setCompletionData] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    bio: "",
    skills: [],
    languages: [],
    hourlyRate: "",
    availability: "AVAILABLE",
  });

  const [skillInput, setSkillInput] = useState("");
  const [languageInput, setLanguageInput] = useState("");

  const commonSkills = [
    "JavaScript", "Python", "Java", "React", "Node.js", "TypeScript",
    "PHP", "Ruby", "Go", "Swift", "Kotlin", "C++", "C#", ".NET",
    "Angular", "Vue.js", "Django", "Flask", "Laravel", "Spring Boot",
    "MongoDB", "PostgreSQL", "MySQL", "Redis", "Docker", "Kubernetes",
    "AWS", "Azure", "GCP", "GraphQL", "REST API", "Microservices",
    "UI/UX Design", "Figma", "Adobe XD", "Photoshop", "Illustrator",
    "HTML", "CSS", "Sass", "Tailwind", "Bootstrap", "Material-UI",
    "Git", "Agile", "Scrum", "DevOps", "CI/CD", "Testing", "Jest", "Cypress"
  ];

  const commonLanguages = [
    "English", "Spanish", "French", "German", "Chinese", "Japanese",
    "Portuguese", "Russian", "Arabic", "Hindi", "Italian", "Korean"
  ];

  useEffect(() => {
    fetchProfile();
    checkCompletion();
  }, []);

  const fetchProfile = async () => {
    try {
      const { data } = await axios.get(GET_MY_FREELANCER_PROFILE_ROUTE, {
        withCredentials: true,
      });

      if (data.profile) {
        setProfile(data.profile);
        setFormData({
          title: data.profile.title || "",
          bio: data.profile.bio || "",
          skills: data.profile.skills || [],
          languages: data.profile.languages || [],
          hourlyRate: data.profile.hourlyRate || "",
          availability: data.profile.availability || "AVAILABLE",
        });
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    }
  };

  const checkCompletion = async () => {
    try {
      const { data } = await axios.get(CHECK_PORTFOLIO_COMPLETION_ROUTE, {
        withCredentials: true,
      });
      setCompletionData(data);
    } catch (error) {
      console.error("Error checking completion:", error);
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const addSkill = (skill) => {
    if (skill && !formData.skills.includes(skill)) {
      setFormData({ ...formData, skills: [...formData.skills, skill] });
      setSkillInput("");
    }
  };

  const removeSkill = (skillToRemove) => {
    setFormData({
      ...formData,
      skills: formData.skills.filter((skill) => skill !== skillToRemove),
    });
  };

  const addLanguage = (language) => {
    if (language && !formData.languages.includes(language)) {
      setFormData({ ...formData, languages: [...formData.languages, language] });
      setLanguageInput("");
    }
  };

  const removeLanguage = (languageToRemove) => {
    setFormData({
      ...formData,
      languages: formData.languages.filter((lang) => lang !== languageToRemove),
    });
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await axios.put(UPDATE_FREELANCER_PROFILE_ROUTE, formData, {
        withCredentials: true,
      });

      await checkCompletion();

      alert("Profile updated successfully!");
      router.push("/seller/portfolio");
    } catch (error) {
      console.error("Error updating profile:", error);
      alert(error.response?.data?.error || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  const nextStep = () => {
    if (step === 1 && !formData.title) {
      alert("Please enter your professional title");
      return;
    }
    if (step === 2 && (!formData.bio || formData.bio.length < 50)) {
      alert("Please write a bio (at least 50 characters)");
      return;
    }
    if (step === 3 && formData.skills.length < 3) {
      alert("Please add at least 3 skills");
      return;
    }
    setStep(step + 1);
  };

  const prevStep = () => {
    setStep(step - 1);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Step {step} of 5</span>
            <span className="text-sm text-gray-500">{((step / 5) * 100).toFixed(0)}% Complete</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(step / 5) * 100}%` }}
            />
          </div>
        </div>

        {/* Step Content */}
        <div className="bg-white rounded-lg shadow-lg p-8">
          {step === 1 && (
            <div>
              <h2 className="text-2xl font-bold mb-2">Welcome to InnerCloud!</h2>
              <p className="text-gray-600 mb-6">Let's set up your freelancer profile</p>
              
              <label className="block mb-2 font-medium">
                Professional Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="e.g., Full Stack Developer, UI/UX Designer"
                className="w-full border border-gray-300 rounded-lg px-4 py-3 mb-6"
              />

              <label className="block mb-2 font-medium">Hourly Rate (LKR)</label>
              <input
                type="number"
                name="hourlyRate"
                value={formData.hourlyRate}
                onChange={handleInputChange}
                placeholder="e.g., 50"
                className="w-full border border-gray-300 rounded-lg px-4 py-3 mb-6"
              />

              <button
                onClick={nextStep}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700"
              >
                Continue
              </button>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="text-2xl font-bold mb-2">Tell us about yourself</h2>
              <p className="text-gray-600 mb-6">Write a compelling bio (minimum 50 characters)</p>
              
              <label className="block mb-2 font-medium">
                Bio <span className="text-red-500">*</span>
              </label>
              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleInputChange}
                placeholder="Describe your experience, expertise, and what makes you unique..."
                rows="6"
                className="w-full border border-gray-300 rounded-lg px-4 py-3 mb-2"
              />
              <p className="text-sm text-gray-500 mb-6">
                {formData.bio.length} / 50 characters minimum
              </p>

              <div className="flex gap-4">
                <button
                  onClick={prevStep}
                  className="flex-1 border border-gray-300 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-50"
                >
                  Back
                </button>
                <button
                  onClick={nextStep}
                  className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700"
                >
                  Continue
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 className="text-2xl font-bold mb-2">Your Skills</h2>
              <p className="text-gray-600 mb-6">Add at least 3 skills (select from common skills or type your own)</p>
              
              <div className="mb-4">
                <label className="block mb-2 font-medium">Common Skills</label>
                <div className="flex flex-wrap gap-2 mb-4">
                  {commonSkills.map((skill) => (
                    <button
                      key={skill}
                      onClick={() => addSkill(skill)}
                      disabled={formData.skills.includes(skill)}
                      className={`px-3 py-1 rounded-full text-sm ${
                        formData.skills.includes(skill)
                          ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                          : "bg-blue-50 text-blue-600 hover:bg-blue-100"
                      }`}
                    >
                      {skill}
                    </button>
                  ))}
                </div>
              </div>

              <label className="block mb-2 font-medium">Or Add Custom Skill</label>
              <div className="flex gap-2 mb-4">
                <input
                  type="text"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && addSkill(skillInput)}
                  placeholder="Type and press Enter"
                  className="flex-1 border border-gray-300 rounded-lg px-4 py-2"
                />
                <button
                  onClick={() => addSkill(skillInput)}
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
                >
                  Add
                </button>
              </div>

              <div className="mb-6">
                <label className="block mb-2 font-medium">
                  Selected Skills ({formData.skills.length})
                </label>
                <div className="flex flex-wrap gap-2">
                  {formData.skills.map((skill) => (
                    <span
                      key={skill}
                      className="bg-blue-600 text-white px-3 py-1 rounded-full text-sm flex items-center gap-2"
                    >
                      {skill}
                      <button onClick={() => removeSkill(skill)} className="hover:text-red-200">
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={prevStep}
                  className="flex-1 border border-gray-300 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-50"
                >
                  Back
                </button>
                <button
                  onClick={nextStep}
                  className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700"
                >
                  Continue
                </button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <h2 className="text-2xl font-bold mb-2">Languages</h2>
              <p className="text-gray-600 mb-6">Add languages you speak</p>
              
              <div className="mb-4">
                <label className="block mb-2 font-medium">Common Languages</label>
                <div className="flex flex-wrap gap-2 mb-4">
                  {commonLanguages.map((language) => (
                    <button
                      key={language}
                      onClick={() => addLanguage(language)}
                      disabled={formData.languages.includes(language)}
                      className={`px-3 py-1 rounded-full text-sm ${
                        formData.languages.includes(language)
                          ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                          : "bg-green-50 text-green-600 hover:bg-green-100"
                      }`}
                    >
                      {language}
                    </button>
                  ))}
                </div>
              </div>

              <label className="block mb-2 font-medium">Or Add Custom Language</label>
              <div className="flex gap-2 mb-4">
                <input
                  type="text"
                  value={languageInput}
                  onChange={(e) => setLanguageInput(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && addLanguage(languageInput)}
                  placeholder="Type and press Enter"
                  className="flex-1 border border-gray-300 rounded-lg px-4 py-2"
                />
                <button
                  onClick={() => addLanguage(languageInput)}
                  className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700"
                >
                  Add
                </button>
              </div>

              <div className="mb-6">
                <label className="block mb-2 font-medium">
                  Selected Languages ({formData.languages.length})
                </label>
                <div className="flex flex-wrap gap-2">
                  {formData.languages.map((language) => (
                    <span
                      key={language}
                      className="bg-green-600 text-white px-3 py-1 rounded-full text-sm flex items-center gap-2"
                    >
                      {language}
                      <button onClick={() => removeLanguage(language)} className="hover:text-red-200">
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={prevStep}
                  className="flex-1 border border-gray-300 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-50"
                >
                  Back
                </button>
                <button
                  onClick={nextStep}
                  className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700"
                >
                  Continue
                </button>
              </div>
            </div>
          )}

          {step === 5 && (
            <div>
              <h2 className="text-2xl font-bold mb-2">Availability Status</h2>
              <p className="text-gray-600 mb-6">Let buyers know when you're available</p>
              
              <label className="block mb-2 font-medium">Current Status</label>
              <select
                name="availability"
                value={formData.availability}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 mb-6"
              >
                <option value="AVAILABLE">Available - Ready for new projects</option>
                <option value="BUSY">Busy - Limited availability</option>
                <option value="NOT_AVAILABLE">Not Available - Taking a break</option>
              </select>

              {completionData && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                  <h3 className="font-medium mb-2">Profile Completion: {completionData.completionPercentage}%</h3>
                  <div className="w-full bg-blue-200 rounded-full h-2 mb-3">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{ width: `${completionData.completionPercentage}%` }}
                    />
                  </div>
                  <p className="text-sm text-gray-700">{completionData.message}</p>
                </div>
              )}

              <div className="flex gap-4">
                <button
                  onClick={prevStep}
                  className="flex-1 border border-gray-300 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-50"
                >
                  Back
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="flex-1 bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 disabled:bg-gray-400"
                >
                  {loading ? "Saving..." : "Complete Setup"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OnboardingPage;
