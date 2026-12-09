@match-filter @us-21
Feature: US-21 Filter fixtures by team
  As a spectator, I want to choose a team and see only its matches
  so that I can follow my team quickly.
  (From user feedback: user 3 wanted a filter to find a team's matches.)

  Background:
    Given a filter tournament with the teams "Alpha, Bravo, Charlie, Delta"
    And the filter tournament fixtures are generated
    And the first filter match ended 3 - 1

  Scenario: Choosing a team shows only its matches
    When the spectator shows the "all" matches of "Alpha"
    Then the spectator sees 3 matches
    And every match shown involves "Alpha"

  Scenario Outline: The team filter still applies when switching between All, Upcoming and Played
    When the spectator shows the "<show>" matches of "<team>"
    Then the spectator sees <count> matches
    And every match shown involves "<team>"

    Examples:
      | show     | team    | count |
      | all      | Bravo   | 3     |
      | upcoming | Alpha   | 2     |
      | played   | Alpha   | 1     |
      | played   | Bravo   | 0     |

  Scenario: "All teams" shows every match again
    When the spectator shows the "all" matches of "Alpha"
    And the spectator chooses "All teams"
    Then the spectator sees 6 matches

  Scenario: An unknown team is refused
    When the spectator asks for the matches of team id 99
    Then the team filter is refused with status 404 and the message "Team not found."
