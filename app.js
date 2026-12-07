const express = require('express')
const {open} = require('sqlite')
const path = require('path')
const sqlite3 = require('sqlite3')

const app = express()
app.use(express.json())
const dbPath = path.join(__dirname, 'cricketTeam.db')
let db = null

const initializationServerAndDB = async () => {
  try {
    db = await open({filename: dbPath, driver: sqlite3.Database})

    app.listen(3000, () => {
      console.log('Server Running at http://localhost:3000/')
    })
  } catch (e) {
    console.log(`error message ${e.message}`)
  }
}
initializationServerAndDB()

const convertDbObjectToResponseObject = dbObject => {
  return {
    playerId: dbObject.player_id,
    playerName: dbObject.player_name,
    jerseyNumber: dbObject.jersey_number,
    role: dbObject.role,
  }
}

app.get('/players/', async (request, response) => {
  const getplayerQuery = `
    SELECT
      *
    FROM
      cricket_team
    `
  const getlist = await db.all(getplayerQuery)
  response.send(
    getlist.map(eachPlayer => convertDbObjectToResponseObject(eachPlayer)),
  )
})

app.post('/players/', async (request, response) => {
  const playerDetails = request.body
  const {playerName, jerseyNumber, role} = playerDetails

  const addPlayerQuery = `

insert into

cricket_team (	
player_name,
jersey_number,
role)
values
(	
'${playerName}'	,
'${jerseyNumber}',
'${role}');`
  const dbResponse = await db.run(addPlayerQuery)
  console.log(dbResponse)
  response.send('Player Added to Team')
})
app.get('/players/:playerId/', async (request, response) => {
  const {playerId} = request.params
  const queryparameters = `
select *
from
cricket_team
where
player_id=${playerId}

;`
  let player = await db.get(queryparameters)
  response.send(player)
})
app.put('/players/:playerId/', async (request, response) => {
  const {playerId} = request.params
  const playerDetails = request.body
  const {playerName, jerseyNumber, role} = playerDetails
  const updatequery = `
update 
cricket_team

set 
player_name='${playerName}',
jersey_number='${jerseyNumber}',
role='${role}'
where 
player_id=${playerId}`
  await db.run(updatequery)
  response.send('Player Details Updated')
})
app.delete('/players/:playerId/', async (request, response) => {
  const {playerId} = request.params
  const deletequery = `

delete 
from cricket_team
where player_id=${playerId}`

  await db.run(deletequery)
  response.send('Player Removed')
})
module.exports = app
