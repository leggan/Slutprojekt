// hjälpfunktioner för tider, används vid bokning

// gör om "10:30" till minuter typ
export function timeToMinutes(timeStr) {
    const [hour, minute] = timeStr.split(":").map(Number)
    return hour * 60 + minute
}

// tillbaka till klockslag som text typ 10:30
export function minutesToTime(totalMinutes) {
    const hour = Math.floor(totalMinutes / 60)
    const minute = totalMinutes % 60
    return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`
}

// kollar om två tidsluckor krockar med varandra
export function timesOverlap(startA, endA, startB, endB) {
    return startA < endB && endA > startB
}

// dagens datum som sträng för jämförelse
export function todayString() {
    return new Date().toISOString().split("T")[0]
}
