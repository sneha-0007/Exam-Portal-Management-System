import { useEffect, useState } from "react";

function App() {
  const [role, setRole] = useState("Admin");
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [students, setStudents] = useState([]);
  const [editingStudentId, setEditingStudentId] = useState(null);
  const [exams, setExams] = useState([]);
  const [marks, setMarks] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentStudentRoll, setCurrentStudentRoll] = useState("101");

  const fetchAllData = async () => {
  setLoading(true);

  try {
    const [studentsData, examsData, marksData, teachersData] = await Promise.all([
      fetch("http://localhost:8080/students").then(res => res.json()),
      fetch("http://localhost:8080/exams").then(res => res.json()),
      fetch("http://localhost:8080/marks").then(res => res.json()),
      fetch("http://localhost:8080/teachers").then(res => res.json()),
    ]);

    setStudents(studentsData);
    setExams(examsData);
    setMarks(marksData);
    setTeachers(teachersData);
  } catch (err) {
    console.error(err);
  } finally {
    setLoading(false);
  }
};


  const [teacherForm, setTeacherForm] = useState({
    fullName: "",
    subjectName: "",
    email: "",
  });
  const [editingTeacherId, setEditingTeacherId] = useState(null);
  const [editingExamId, setEditingExamId] = useState(null);
  const [editingMarkId, setEditingMarkId] = useState(null);

  const [studentForm, setStudentForm] = useState({
  fullName: "",
  rollNo: "",
  className: "",
  section: "",
  email: "",
});

  const [examForm, setExamForm] = useState({
  examName: "",
  examType: "",
  className: "",
  examDate: "",
  teacherId: "",
});

const [marksForm, setMarksForm] = useState({
  studentId: "",
  examId: "",
  subjectName: "",
  marksObtained: "",
  totalMarks: "",
});

useEffect(() => {
  const loadData = async () => {
    await fetchAllData();
  };

  loadData();
}, []);
  
  const handleStudentSubmit = async () => {
    if (
      !studentForm.fullName.trim() ||
      !studentForm.rollNo.trim() ||
      !studentForm.className.trim() ||
      !studentForm.section.trim() ||
      !studentForm.email.trim()
    ) {
      alert("Please fill all student fields");
      return;
    }

    try {
      const isEditing = !!editingStudentId;

      const url = isEditing
        ? `http://localhost:8080/students/${editingStudentId}`
        : "http://localhost:8080/students";

      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(studentForm),
      });

      const data = await res.json();

      if (isEditing) {
        setStudents(students.map((s) => (s.id === editingStudentId ? data : s)));
      } else {
        setStudents([...students, data]);
      }

      setStudentForm({
        fullName: "",
        rollNo: "",
        className: "",
        section: "",
        email: "",
      });

      setEditingStudentId(null);
      setActiveTab("Students");

      alert(isEditing ? "Student updated!" : "Student added!");
    } catch (error) {
      console.error(error);
      alert("Something went wrong");
    }
  };

  const handleTeacherSubmit = async () => {
  if (
    !teacherForm.fullName.trim() ||
    !teacherForm.subjectName.trim() ||
    !teacherForm.email.trim()
  ) {
    alert("Please fill all teacher fields");
    return;
  }

  const isEditing = !!editingTeacherId;

  const url = isEditing
    ? `http://localhost:8080/teachers/${editingTeacherId}`
    : "http://localhost:8080/teachers";

  const method = isEditing ? "PUT" : "POST";

  try {
    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(teacherForm),
    });

    setTeacherForm({
      fullName: "",
      subjectName: "",
      email: "",
    });

    setEditingTeacherId(null);
    await fetchAllData();
    setActiveTab("Teachers");

    alert(isEditing ? "Teacher updated successfully!" : "Teacher added successfully!");
  } catch (error) {
    console.error(error);
    alert("Something went wrong while saving teacher");
  }
};

  const handleExamSubmit = async () => {
    if (
      !examForm.examName.trim() ||
      !examForm.examType.trim() ||
      !examForm.className.trim() ||
      !examForm.examDate.trim()
    ) {
      alert("Please fill all exam fields");
      return;
    }

    try {
      const url = editingExamId
        ? `http://localhost:8080/exams/${editingExamId}`
        : "http://localhost:8080/exams";

      const method = editingExamId ? "PUT" : "POST";

      const res = await fetch(url, {
        method: method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          examName: examForm.examName,
          examType: examForm.examType,
          className: examForm.className,
          examDate: examForm.examDate,
          teacher: examForm.teacherId
            ? { id: Number(examForm.teacherId) }
            : null,
        }),
      });

      const data = await res.json();

      if (editingExamId) {
        setExams(
          exams.map((e) => (e.id === editingExamId ? data : e))
        );
      } else {
        setExams([...exams, data]);
      }

      setExamForm({
        examName: "",
        examType: "",
        className: "",
        examDate: "",
        teacherId: "",
      });

      setEditingExamId(null);

      setActiveTab("Exams");
      alert(editingExamId ? "Exam updated successfully!" : "Exam added successfully!");
    } catch (error) {
      console.error("Error saving exam:", error);
      alert("Something went wrong while saving exam");
    }
  };

  const handleMarksSubmit = async () => {
  if (
    !marksForm.studentId ||
    !marksForm.examId ||
    !marksForm.subjectName.trim() ||
    !marksForm.marksObtained ||
    !marksForm.totalMarks
  ) {
    alert("Please fill all marks fields");
    return;
  }

  if (Number(marksForm.marksObtained) > Number(marksForm.totalMarks)) {
    alert("Marks cannot be greater than total marks");
    return;
  }

  if (Number(marksForm.marksObtained) < 0) {
    alert("Marks cannot be negative");
    return;
  }

  const exists = marks.some(
    (m) =>
      m.student?.id == marksForm.studentId &&
      m.exam?.id == marksForm.examId &&
      m.subjectName.trim().toLowerCase() ===
        marksForm.subjectName.trim().toLowerCase() &&
      m.id !== editingMarkId
  );

  if (exists) {
    alert("Marks already exist for this student and subject!");
    return;
  }

  try {
    const isEditing = !!editingMarkId;

    const url = isEditing
      ? `http://localhost:8080/marks/${editingMarkId}`
      : "http://localhost:8080/marks";

    const method = isEditing ? "PUT" : "POST";

    await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        student: { id: Number(marksForm.studentId) },
        exam: { id: Number(marksForm.examId) },
        subjectName: marksForm.subjectName,
        marksObtained: Number(marksForm.marksObtained),
        totalMarks: Number(marksForm.totalMarks),
      }),
    });

    const refreshed = await fetch("http://localhost:8080/marks");
    const updatedMarks = await refreshed.json();
    setMarks(updatedMarks);

    setMarksForm({
      studentId: "",
      examId: "",
      subjectName: "",
      marksObtained: "",
      totalMarks: "",
    });

    setEditingMarkId(null);
    setActiveTab("Marks");

    alert(isEditing ? "Marks updated successfully!" : "Marks added successfully!");
  } catch (err) {
    console.error(err);
    alert("Something went wrong while saving marks");
  }
};

  const stats = {
    Students: students.length,
    Teachers: teachers.length,
    Exams: exams.length,
    Marks: marks.length,
  };

  const menuItems =
  role === "Admin"
    ? ["Dashboard", "Students", "Teachers", "Exams", "Marks", "Results"]
    : ["Students", "Teachers", "Exams", "Results"];

  const cardStyle = {
    background: "linear-gradient(135deg, rgba(30,41,59,0.92), rgba(15,23,42,0.82))",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: "22px",
    padding: "22px",
    boxShadow: "0 0 30px rgba(168,85,247,0.18)",
    backdropFilter: "blur(10px)",
    WebkitBackdropFilter: "blur(10px)",
    transition: "0.3s ease",
  };

  const buttonStyle = {
  background: "rgba(255,255,255,0.06)",
  border: "1px solid rgba(255,255,255,0.1)",
  padding: "12px 20px",
  borderRadius: "10px",
  color: "white",
  fontWeight: "600",
  cursor: "pointer",
  transition: "all 0.3s ease",
};

const inputStyle = {
  padding: "12px",
  borderRadius: "10px",
  border: "1px solid rgba(255,255,255,0.1)",
  background: "rgba(255,255,255,0.05)",
  color: "white",
  outline: "none",
};


  const getContent = () => {

    if (loading) {
      return (
        <div style={{ color: "#94a3b8", fontSize: "18px" }}>
          Loading data...
        </div>
      );
    }

    switch (activeTab) {
      case "Add Student":
        return (
          <div style={cardStyle}>
            <h3 style={{ fontSize: "28px", marginBottom: "18px", color: "#22d3ee" }}>
              Add Student
            </h3>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
              <input
                placeholder="Full Name"
                style={inputStyle}
                value={studentForm.fullName}
                onChange={(e) =>
                  setStudentForm({ ...studentForm, fullName: e.target.value })
                }
              />
              <input
                placeholder="Roll No"
                style={inputStyle}
                value={studentForm.rollNo}
                onChange={(e) =>
                  setStudentForm({ ...studentForm, rollNo: e.target.value })
                }
              />
              <input
                placeholder="Class"
                style={inputStyle}
                value={studentForm.className}
                onChange={(e) =>
                  setStudentForm({ ...studentForm, className: e.target.value })
                }
              />
              <input
                placeholder="Section"
                style={inputStyle}
                value={studentForm.section}
                onChange={(e) =>
                  setStudentForm({ ...studentForm, section: e.target.value })
                }
              />
              <input
                placeholder="Email"
                style={{ ...inputStyle, gridColumn: "1 / span 2" }}
                value={studentForm.email}
                onChange={(e) =>
                  setStudentForm({ ...studentForm, email: e.target.value })
                }
              />
            </div>

            <button 
              style={{ ...buttonStyle, marginTop: "18px" }}
              onClick={handleStudentSubmit}
            >
              Submit Student
            </button>
          </div>
        );

      case "Add Exam":
        return (
          <div style={cardStyle}>
            <h3 style={{ fontSize: "28px", marginBottom: "18px", color: "#22d3ee" }}>
              Add Exam
            </h3>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
              <input
                style={inputStyle}
                placeholder="Exam Name"
                value={examForm.examName}
                onChange={(e) =>
                  setExamForm({ ...examForm, examName: e.target.value })
                }
              />
              <input
                style={inputStyle}
                placeholder="Exam Type"
                value={examForm.examType}
                onChange={(e) =>
                  setExamForm({ ...examForm, examType: e.target.value })
                }
              />
              <input
                style={inputStyle}
                placeholder="Class"
                value={examForm.className}
                onChange={(e) =>
                  setExamForm({ ...examForm, className: e.target.value })
                }
              />
              <input
                type="date"
                style={inputStyle}
                value={examForm.examDate}
                onChange={(e) =>
                  setExamForm({ ...examForm, examDate: e.target.value })
                }
              />
              
              <select
                value={examForm.teacherId}
                onChange={(e) =>
                  setExamForm({ ...examForm, teacherId: e.target.value })
                }
                style={inputStyle}
              >
                <option value="">Select Teacher</option>
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.fullName}
                  </option>
                ))}
              </select>

            </div>

            <button 
              style={{ ...buttonStyle, marginTop: "18px" }}
              onClick={handleExamSubmit}
            >
              {editingExamId ? "Update Exam" : "Submit Exam"}
            </button>
          </div>
        );
      
      case "Students":
        return (
          <div style={{ display: "grid", gap: "22px" }}>
            <div style={cardStyle}>
              <h3 style={{ fontSize: "26px", marginBottom: "18px", color: "#a855f7" }}>
                Student List
              </h3>

              <div style={{ overflowX: "auto" }}>
                {students.length === 0 ? (
                  <p style={{ color: "#94a3b8", padding: "10px" }}>
                    No students available
                  </p>
                ) : (
                  <table
                    style={{
                      width: "100%",
                      borderCollapse: "collapse",
                      color: "white",
                      tableLayout: "fixed",
                    }}
                  >
                    <thead>
                      <tr style={{ textAlign: "left", color: "#94a3b8" }}>
                        <th style={{ padding: "12px", width: "18%" }}>Name</th>
                        <th style={{ padding: "12px", width: "12%" }}>Roll No</th>
                        <th style={{ padding: "12px", width: "14%" }}>Class</th>
                        <th style={{ padding: "12px", width: "12%" }}>Section</th>
                        <th style={{ padding: "12px", width: "24%" }}>Email</th>
                        {role === "Admin" && (
                          <th style={{ padding: "12px", width: "20%" }}>Action</th>
                        )}
                      </tr>
                    </thead>

                    <tbody>
                      {students.map((student) => (
                        <tr
                          key={student.id}
                          style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}
                        >
                          <td style={{ padding: "12px" }}>{student.fullName}</td>
                          <td style={{ padding: "12px" }}>{student.rollNo}</td>
                          <td style={{ padding: "12px" }}>{student.className}</td>
                          <td style={{ padding: "12px" }}>{student.section}</td>
                          <td style={{ padding: "12px" }}>{student.email}</td>

                          {role === "Admin" && (
                            <td style={{ padding: "12px" }}>
                              <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                                <button
                                  style={{
                                    ...buttonStyle,
                                    padding: "8px 14px",
                                    fontSize: "14px",
                                    minWidth: "80px",
                                  }}
                                  onClick={() => {
                                    setEditingStudentId(student.id);

                                    setStudentForm({
                                      fullName: student.fullName,
                                      rollNo: student.rollNo,
                                      className: student.className,
                                      section: student.section,
                                      email: student.email,
                                    });

                                    setActiveTab("Add Student");
                                  }}
                                >
                                  Edit
                                </button>

                                <button
                                  style={{
                                    ...buttonStyle,
                                    padding: "8px 14px",
                                    fontSize: "14px",
                                    minWidth: "80px",
                                  }}
                                  onClick={async () => {
                                    await fetch(`http://localhost:8080/students/${student.id}`, {
                                      method: "DELETE",
                                    });

                                    setStudents(students.filter((s) => s.id !== student.id));

                                    if (editingStudentId === student.id) {
                                      setEditingStudentId(null);
                                    }

                                    alert("Student deleted successfully!");
                                  }}
                                >
                                  Delete
                                </button>
                              </div>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        );

      case "Teachers":
        return (
          <div style={cardStyle}>
            <h3 style={{ color: "#22d3ee", marginBottom: "18px", fontSize: "26px" }}>
              Teachers
            </h3>

            {/* LIST FIRST */}
            {teachers.length === 0 ? (
              <p style={{ color: "#94a3b8", marginBottom: "24px" }}>
                No teachers available
              </p>
            ) : (
              <div style={{ overflowX: "hidden", marginBottom: "28px" }}>
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    color: "white",
                    tableLayout: "fixed",
                  }}
                >
                  <thead>
                    <tr style={{ color: "#94a3b8", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
                      <th style={{ padding: "12px", textAlign: "left", width: "24%" }}>Name</th>
                      <th style={{ padding: "12px", textAlign: "left", width: "22%" }}>Subject</th>
                      <th style={{ padding: "12px", textAlign: "left", width: "30%" }}>Email</th>
                      {role === "Admin" && (
                        <th style={{ padding: "12px", textAlign: "left", width: "24%" }}>Action</th>
                      )}
                    </tr>
                  </thead>

                  <tbody>
                    {teachers.map((t) => (
                      <tr
                        key={t.id}
                        style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}
                      >
                        <td style={{ padding: "12px", textAlign: "left" }}>{t.fullName}</td>
                        <td style={{ padding: "12px", textAlign: "left" }}>{t.subjectName}</td>
                        <td style={{ padding: "12px", textAlign: "left" }}>{t.email}</td>
                        
                        {role === "Admin" && (
                        <td style={{ padding: "12px", textAlign: "left" }}>
                          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                            <button
                              style={{
                                ...buttonStyle,
                                padding: "8px 14px",
                                fontSize: "14px",
                                minWidth: "80px",
                              }}
                              onClick={() => {
                                setEditingTeacherId(t.id);
                                setTeacherForm({
                                  fullName: t.fullName,
                                  subjectName: t.subjectName,
                                  email: t.email,
                                });
                              }}
                            >
                              Edit
                            </button>

                            <button
                              style={{
                                ...buttonStyle,
                                padding: "8px 14px",
                                fontSize: "14px",
                                minWidth: "80px",
                              }}
                              onClick={async () => {
                                try {
                                  const res = await fetch(`http://localhost:8080/teachers/${t.id}`, {
                                    method: "DELETE",
                                  });

                                  const msg = await res.text();

                                  if (!res.ok) {
                                    alert(msg || "Unable to delete teacher");
                                    return;
                                  }

                                  await fetchAllData();

                                  if (editingTeacherId === t.id) {
                                    setEditingTeacherId(null);
                                    setTeacherForm({
                                      fullName: "",
                                      subjectName: "",
                                      email: "",
                                    });
                                  }

                                  alert(msg || "Teacher deleted successfully!");
                                } catch (error) {
                                  console.error(error);
                                  alert("Something went wrong while deleting teacher");
                                }
                              }}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* FORM BELOW */}
            {role === "Admin" && (
              <div style={{ display: "grid", gap: "12px" }}>
                <input
                  placeholder="Full Name"
                  value={teacherForm.fullName}
                  onChange={(e) =>
                    setTeacherForm({ ...teacherForm, fullName: e.target.value })
                  }
                  style={inputStyle}
                />

                <input
                  placeholder="Subject"
                  value={teacherForm.subjectName}
                  onChange={(e) =>
                    setTeacherForm({ ...teacherForm, subjectName: e.target.value })
                  }
                  style={inputStyle}
                />

                <input
                  placeholder="Email"
                  value={teacherForm.email}
                  onChange={(e) =>
                    setTeacherForm({ ...teacherForm, email: e.target.value })
                  }
                  style={inputStyle}
                />

                <button
                  style={{ ...buttonStyle, marginTop: "4px" }}
                  onClick={handleTeacherSubmit}
                >
                  {editingTeacherId ? "Update Teacher" : "Add Teacher"}
                </button>
              </div>
            )}
          </div>
        );

      case "Exams":
        return (
          <div style={cardStyle}>
            <h3 style={{ fontSize: "26px", marginBottom: "18px", color: "#a855f7" }}>
              Exam List
            </h3>

            <div style={{ overflowX: "auto" }}>
              {exams.length === 0 ? (
                <p style={{ color: "#94a3b8", padding: "10px" }}>
                  No exams available
                </p>
              ) : (
              <table style={{ width: "100%", borderCollapse: "collapse", color: "white" }}>
                <thead>
                  <tr style={{ textAlign: "left", color: "#94a3b8" }}>
                    <th style={{ padding: "12px" }}>Exam Name</th>
                    <th style={{ padding: "12px" }}>Type</th>
                    <th style={{ padding: "12px" }}>Class</th>
                    <th style={{ padding: "12px" }}>Date</th>
                    <th style={{ padding: "12px" }}>Teacher</th>
                    {role === "Admin" && (
                      <th style={{ padding: "12px", width: "20%" }}>Action</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {exams.map((exam) => (
                    <tr key={exam.id} style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}>
                      
                      <td style={{ padding: "12px" }}>{exam.examName}</td>
                      <td style={{ padding: "12px" }}>{exam.examType}</td>
                      <td style={{ padding: "12px" }}>{exam.className}</td>
                      <td style={{ padding: "12px" }}>{exam.examDate}</td>

                      {/* FIXED TEACHER COLUMN */}
                      <td style={{ padding: "12px" }}>
                        {exam.teacher?.fullName || "Not Assigned"}
                      </td>

                      {/* ACTION COLUMN */}
                      {role === "Admin" && (
                        <td style={{ padding: "12px" }}>
                          <button
                            style={buttonStyle}
                            onClick={() => {
                              setEditingExamId(exam.id);

                              setExamForm({
                                examName: exam.examName,
                                examType: exam.examType,
                                className: exam.className,
                                examDate: exam.examDate,
                                teacherId: exam.teacher?.id || "",
                              });

                              setActiveTab("Add Exam");
                            }}
                          >
                            Edit
                          </button>

                          <button
                            style={buttonStyle}
                            onClick={async () => {
                              await fetch(`http://localhost:8080/exams/${exam.id}`, {
                                method: "DELETE",
                              });

                              setExams(exams.filter((e) => e.id !== exam.id));

                              alert("Exam deleted successfully!");
                            }}
                          >
                            Delete
                          </button>
                        </td>
                      )}

                    </tr>
                  ))}
                </tbody>
              </table>
              )}
            </div>
          </div>
          );

      case "Marks":
        return (
          <div style={cardStyle}>
            <h3 style={{ fontSize: "26px", marginBottom: "18px", color: "#a855f7" }}>
              Marks List
            </h3>

            <div style={{ overflowX: "hidden" }}>
              {marks.length === 0 ? (
                <p style={{ color: "#94a3b8", padding: "10px" }}>
                  No marks available
                </p>
              ) : (
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    color: "white",
                    tableLayout: "fixed",
                  }}
                >
                  <thead>
                    <tr style={{ color: "#94a3b8" }}>
                      <th style={{ padding: "12px", textAlign: "left", width: "16%" }}>Student</th>
                      <th style={{ padding: "12px", textAlign: "left", width: "14%" }}>Exam</th>
                      <th style={{ padding: "12px", textAlign: "left", width: "14%" }}>Subject</th>
                      <th style={{ padding: "12px", textAlign: "left", width: "10%" }}>Marks</th>
                      <th style={{ padding: "12px", textAlign: "left", width: "10%" }}>Total</th>
                      <th style={{ padding: "12px", textAlign: "left", width: "10%" }}>%</th>
                      {role === "Admin" && (
                        <th style={{ padding: "12px", textAlign: "left", width: "26%" }}>Action</th>
                      )}
                    </tr>
                  </thead>
                  
                  <tbody>
                    {marks
                      .filter((m) =>
                        role === "Admin"
                          ? true
                          : m.student?.rollNo === currentStudentRoll
                      )
                      .map((m) => (
                      <tr
                        key={m.id}
                        style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}
                      >
                        <td style={{ padding: "12px", textAlign: "left", width: "16%" }}>
                          {m.student?.fullName || "N/A"}
                        </td>

                        <td style={{ padding: "12px", textAlign: "left", width: "14%" }}>
                          {m.exam?.examName || "N/A"}
                        </td>

                        <td style={{ padding: "12px", textAlign: "left", width: "14%" }}>
                          {m.subjectName}
                        </td>

                        <td style={{ padding: "12px", textAlign: "left", width: "10%" }}>
                          {m.marksObtained}
                        </td>

                        <td style={{ padding: "12px", textAlign: "left", width: "10%" }}>
                          {m.totalMarks}
                        </td>

                        <td
                          style={{
                            padding: "12px",
                            textAlign: "left",
                            width: "10%",
                            fontWeight: "700",
                            color:
                              (m.totalMarks > 0 ? (m.marksObtained / m.totalMarks) * 100 : 0) >= 50
                                ? "#22c55e"
                                : "#ef4444",
                          }}
                        >
                          {m.totalMarks > 0
                            ? ((m.marksObtained / m.totalMarks) * 100).toFixed(1)
                            : "0"}%

                          <div style={{
                            marginTop: "4px",
                            fontSize: "12px",
                            fontWeight: "700",
                            color:
                              (m.totalMarks > 0 ? (m.marksObtained / m.totalMarks) * 100 : 0) >= 50
                                ? "#22c55e"
                                : "#ef4444",
                          }}>
                            {(m.totalMarks > 0 ? (m.marksObtained / m.totalMarks) * 100 : 0) >= 50 ? "PASS" : "FAIL"}
                          </div>
                        </td>

                        {role === "Admin" && (
                          <td style={{ padding: "12px" }}>
                            <button
                              style={{ ...buttonStyle, marginRight: "8px" }}
                              onClick={() => {
                                setEditingMarkId(m.id);

                                setMarksForm({
                                  studentId: m.student?.id || "",
                                  examId: m.exam?.id || "",
                                  subjectName: m.subjectName || "",
                                  marksObtained: m.marksObtained || "",
                                  totalMarks: m.totalMarks || "",
                                });

                                setActiveTab("Upload Marks");
                              }}
                            >
                              Edit
                            </button>

                            <button
                              style={buttonStyle}
                              onClick={async () => {
                                await fetch(`http://localhost:8080/marks/${m.id}`, {
                                  method: "DELETE",
                                });

                                setMarks(marks.filter((item) => item.id !== m.id));

                                alert("Marks deleted successfully!");
                              }}
                            >
                              Delete
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        );

      case "Upload Marks":
        return (
          <div style={cardStyle}>
            <h3 style={{ fontSize: "28px", marginBottom: "18px", color: "#22d3ee" }}>
              Upload Marks
            </h3>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
              
              {/* Student */}
              <select
                value={marksForm.studentId}
                onChange={(e) =>
                  setMarksForm({ ...marksForm, studentId: e.target.value })
                }
                style={inputStyle}
              >
                <option value="">Select Student</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.fullName}
                  </option>
                ))}
              </select>

              {/* Exam */}
              <select
                value={marksForm.examId}
                onChange={(e) =>
                  setMarksForm({ ...marksForm, examId: e.target.value })
                }
                style={inputStyle}
              >
                <option value="">Select Exam</option>
                {exams.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.examName}
                  </option>
                ))}
              </select>

              {/* Subject */}
              <input
                placeholder="Subject Name"
                value={marksForm.subjectName}
                onChange={(e) =>
                  setMarksForm({ ...marksForm, subjectName: e.target.value })
                }
                style={inputStyle}
              />

              {/* Marks Obtained */}
              <input
                type="number"
                placeholder="Marks Obtained"
                value={marksForm.marksObtained}
                onChange={(e) =>
                  setMarksForm({ ...marksForm, marksObtained: e.target.value })
                }
                style={inputStyle}
              />

              {/* Total Marks */}
              <input
                type="number"
                placeholder="Total Marks"
                value={marksForm.totalMarks}
                onChange={(e) =>
                  setMarksForm({ ...marksForm, totalMarks: e.target.value })
                }
                style={{ ...inputStyle, gridColumn: "1 / span 2" }}
              />
            </div>

            <button
              style={{ ...buttonStyle, marginTop: "18px" }}
              onClick={handleMarksSubmit}
            >
              {editingMarkId ? "Update Marks" : "Submit Marks"}
            </button>
          </div>
        );
      
      case "Results":
  return (
    <div style={cardStyle}>
      <h3 style={{ fontSize: "26px", marginBottom: "18px", color: "#22d3ee" }}>
        Results
      </h3>

      <div style={{ overflowX: "auto" }}>
        {marks.length === 0 ? (
          <p style={{ color: "#94a3b8", padding: "10px" }}>
            No results available
          </p>
        ) : (
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              color: "white",
              tableLayout: "fixed",
            }}
          >
            <thead>
              <tr style={{ color: "#94a3b8" }}>
                <th style={{ padding: "12px", textAlign: "left" }}>Student</th>
                <th style={{ padding: "12px", textAlign: "left" }}>Exam</th>
                <th style={{ padding: "12px", textAlign: "left" }}>Subject</th>
                <th style={{ padding: "12px", textAlign: "left" }}>Marks</th>
                <th style={{ padding: "12px", textAlign: "left" }}>Percentage</th>
              </tr>
            </thead>

            <tbody>
              {marks.map((m) => {
                const percentage =
                  m.totalMarks > 0
                    ? (m.marksObtained / m.totalMarks) * 100
                    : 0;

                const isPass = percentage >= 50;

                return (
                  <tr
                    key={m.id}
                    style={{
                      borderTop: "1px solid rgba(255,255,255,0.08)",
                    }}
                  >
                    <td style={{ padding: "12px" }}>
                      {m.student?.fullName || "N/A"}
                    </td>

                    <td style={{ padding: "12px" }}>
                      {m.exam?.examName || "N/A"}
                    </td>

                    <td style={{ padding: "12px" }}>
                      {m.subjectName}
                    </td>

                    <td style={{ padding: "12px" }}>
                      {m.marksObtained}/{m.totalMarks}
                    </td>

                    <td
                      style={{
                        padding: "12px",
                        fontWeight: "600",
                        color: isPass ? "#22c55e" : "#ef4444",
                      }}
                    >
                      {percentage.toFixed(1)}%

                      {/* 🔥 PASS / FAIL BADGE */}
                      <div
                        style={{
                          marginTop: "6px",
                          display: "inline-block",
                          padding: "4px 10px",
                          borderRadius: "999px",
                          fontSize: "12px",
                          fontWeight: "700",
                          background: isPass
                            ? "rgba(34,197,94,0.15)"
                            : "rgba(239,68,68,0.15)",
                          color: isPass ? "#22c55e" : "#ef4444",
                          border: isPass
                            ? "1px solid rgba(34,197,94,0.4)"
                            : "1px solid rgba(239,68,68,0.4)",
                        }}
                      >
                        {isPass ? "PASS" : "FAIL"}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );

      default:
        return (
          <>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "20px",
                marginBottom: "26px",
              }}
            >
              {Object.entries(stats).map(([label, value]) => (
                <div
                  key={label}
                  style={{
                    ...cardStyle,
                    cursor: "pointer",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-6px) scale(1.01)";
                    e.currentTarget.style.boxShadow = "0 0 35px rgba(34,211,238,0.22)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0) scale(1)";
                    e.currentTarget.style.boxShadow = "0 0 30px rgba(168,85,247,0.18)";
                  }}
                >
                  <p style={{ color: "#94a3b8", marginBottom: "10px", fontSize: "14px" }}>
                    Total {label}
                  </p>
                  <h2 style={{ fontSize: "34px", fontWeight: "800" }}>{value}</h2>
                </div>
              ))}
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1.8fr 1fr",
                gap: "22px",
              }}
            >
              <div style={cardStyle}>
                <h3 style={{ fontSize: "24px", marginBottom: "18px", color: "#22d3ee" }}>
                  Key Features
                </h3>

                <div style={{ color: "#cbd5e1", lineHeight: "2.1", fontSize: "15px" }}>
                  <p>• Add, update, and delete student records</p>
                  <p>• Manage teacher information and subject assignment</p>
                  <p>• Create exams and assign teachers to exams</p>
                  <p>• Upload, edit, and delete marks for students</p>
                  <p>• View results with percentage and pass/fail status</p>
                </div>
              </div>
              {role === "Admin" && (
              <div style={cardStyle}>
                <h3 style={{ fontSize: "24px", marginBottom: "18px", color: "#a855f7" }}>
                  Quick Access
                </h3>

                <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                  <button
                    style={{
                      background: "rgba(255,255,255,0.06)",
                      color: "white",
                      border: "none",
                      borderRadius: "14px",
                      padding: "14px",
                      fontWeight: "700",
                      cursor: "pointer",
                    }}
                    onClick={() => setActiveTab("Add Student")}
                    onMouseEnter={(e) => {
                      e.target.style.background = "linear-gradient(135deg, #22d3ee, #a855f7)";
                      e.target.style.boxShadow = "0 0 20px rgba(168,85,247,0.6)";
                    }}

                    onMouseLeave={(e) => {
                      e.target.style.background = "rgba(255,255,255,0.06)";
                      e.target.style.boxShadow = "none";
                    }}
                  >
                    Add Student
                  </button>

                  <button
                    style={{
                      background: "rgba(255,255,255,0.06)",
                      color: "white",
                      border: "1px solid rgba(255,255,255,0.08)",
                      borderRadius: "14px",
                      padding: "14px",
                      fontWeight: "700",
                      cursor: "pointer",
                    }}

                    onClick={() => setActiveTab("Add Exam")}
                    onMouseEnter={(e) => {
                      e.target.style.background = "linear-gradient(135deg, #22d3ee, #a855f7)";
                      e.target.style.boxShadow = "0 0 20px rgba(168,85,247,0.6)";
                    }}

                    onMouseLeave={(e) => {
                      e.target.style.background = "rgba(255,255,255,0.06)";
                      e.target.style.boxShadow = "none";
                    }}
                  >
                    Add Exam
                  </button>

                  <button
                    style={{
                      background: "rgba(255,255,255,0.06)",
                      color: "white",
                      border: "1px solid rgba(255,255,255,0.08)",
                      borderRadius: "14px",
                      padding: "14px",
                      fontWeight: "700",
                      cursor: "pointer",
                    }}
                    
                    onClick={() => setActiveTab("Upload Marks")}
                    onMouseEnter={(e) => {
                      e.target.style.background = "linear-gradient(135deg, #22d3ee, #a855f7)";
                      e.target.style.boxShadow = "0 0 20px rgba(168,85,247,0.6)";
                    }}

                    onMouseLeave={(e) => {
                      e.target.style.background = "rgba(255,255,255,0.06)";
                      e.target.style.boxShadow = "none";
                    }}
                  >
                    Upload Marks
                  </button>
                </div>
              </div>
              )}
            </div>
          </>
        );
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        background:
          "radial-gradient(circle at top left, #1d4ed8 0%, #0f172a 28%, #020617 68%, #000814 100%)",
        color: "white",
        fontFamily: "Poppins, sans-serif",
      }}
    >
      <aside
        style={{
          width: "260px",
          padding: "28px 18px",
          background: "rgba(2,6,23,0.78)",
          borderRight: "1px solid rgba(255,255,255,0.07)",
          boxShadow: "10px 0 35px rgba(0,0,0,0.25)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
        }}
      >
        <div
          style={{
            fontSize: "34px",
            fontWeight: "800",
            marginBottom: "34px",
            letterSpacing: "0.4px",
            fontFamily: "Orbitron, sans-serif",
            color: "#22d3ee",
            textShadow: "0 0 12px rgba(34,211,238,0.7)",
          }}
        >
          Exam Portal
        </div>

        {menuItems.map((item) => (
          <div
            key={item}
            onClick={() => setActiveTab(item)}
            onMouseEnter={(e) => {
              if (activeTab !== item) {
                e.currentTarget.style.background = "rgba(168,85,247,0.16)";
              }
            }}
            onMouseLeave={(e) => {
              if (activeTab !== item) {
                e.currentTarget.style.background = "transparent";
              }
            }}
            style={{
              padding: "14px 16px",
              borderRadius: "14px",
              marginBottom: "12px",
              color: activeTab === item ? "#ffffff" : "#cbd5e1",
              background:
                activeTab === item
                  ? "linear-gradient(135deg, rgba(34,211,238,0.25), rgba(168,85,247,0.28))"
                  : "transparent",
              border:
                activeTab === item
                  ? "1px solid rgba(255,255,255,0.12)"
                  : "1px solid transparent",
              fontWeight: activeTab === item ? "700" : "500",
              cursor: "pointer",
              transition: "0.3s ease",
              userSelect: "none",
            }}
          >
            {item}
          </div>
        ))}
      </aside>

      <main style={{ flex: 1, padding: "34px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "28px",
          }}
        >
          <div>
            <h1
              style={{
                fontSize: "42px",
                fontWeight: "800",
                marginBottom: "8px",
                fontFamily: "Orbitron, sans-serif",
                background: "linear-gradient(90deg, #22d3ee, #a855f7)",
                WebkitBackgroundClip: "text",
                color: "transparent",
              }}
            >
              {activeTab}
            </h1>
            <p style={{ color: "#94a3b8", fontSize: "16px" }}>
              Smart overview of your exam portal management system
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              style={{
                padding: "10px 14px",
                borderRadius: "12px",
                background: "rgba(255,255,255,0.08)",
                color: "white",
                border: "1px solid rgba(255,255,255,0.1)",
                outline: "none",
                cursor: "pointer",
              }}
            >
              <option value="Admin" style={{ color: "black" }}>Admin</option>
              <option value="Student" style={{ color: "black" }}>Student</option>
            </select>

                {/* 2️⃣ 🔥 YE NAYA STUDENT DROPDOWN (YAHAN ADD KARNA HAI) */}
                  {role === "Student" && (
                    <select
                      value={currentStudentRoll}
                      onChange={(e) => setCurrentStudentRoll(e.target.value)}
                      style={{
                        padding: "10px",
                        borderRadius: "10px",
                        background: "rgba(255,255,255,0.08)",
                        color: "white",
                        border: "1px solid rgba(255,255,255,0.1)",
                      }}
                    >
                      {students.map((s) => (
                        <option key={s.id} value={s.rollNo}>
                          {s.fullName}
                        </option>
                      ))}
                    </select>
                  )}

            <div
              onClick={() => setActiveTab(role === "Admin" ? "Dashboard" : "Results")}
              style={{
                padding: "14px 20px",
                borderRadius: "16px",
                background: "linear-gradient(135deg, rgba(34,211,238,0.25), rgba(168,85,247,0.28))",
                border: "1px solid rgba(255,255,255,0.12)",
                fontWeight: "700",
                color: "#e2e8f0",
                boxShadow: "0 0 20px rgba(168,85,247,0.35)",
                cursor: "pointer",
                transition: "0.3s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-2px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              {role === "Admin" ? "Admin Panel" : "Student Panel"}
            </div>
          </div>
        </div>

        {getContent()}
      </main>
    </div>
  );
}


export default App;