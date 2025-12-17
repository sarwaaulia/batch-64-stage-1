async function deleteProject(id) {
    const confirmMsg = confirm(`are you sure want to delete this project?`)
    if (!confirmMsg) return

    try {
        const res = await fetch(`/projects/${id}`,
            {
                method: "DELETE"
            });

        if (res.ok) {
            alert(`project deleted`)
            window.location.href = `/projects`
        } else {
            const msg = await res.text()
            alert(msg)
        }
    } catch (error) {
        console.error(`cant delete this project`, error);
    };
};

async function editProject(id) {
    try {
        const updateProject = {
            name: document.getElementById("name").value,
            sdate: document.getElementById("sdate").value,
            edate: document.getElementById("edate").value,
            description: document.getElementById("description").value,
        }

        const res = await fetch(`/projects/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(updateProject)
        });

        if (!res.ok) {
            throw new Error(`failed to update project`)
        }

        const result = await res.json()
        alert(`updated success`)
        window.location.href = "/projects"
    } catch (error) {
        console.error(`failed update project`, error)
    }
}