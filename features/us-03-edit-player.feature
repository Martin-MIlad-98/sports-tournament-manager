@players @us-03
Feature: US-03 Edit or remove a player
  As a team captain, I want to edit or remove a player
  so that my squad list is correct.

  Background:
    Given the captain's team "Engineering Eagles" is registered
    And the squad already has player "Test Player A" with shirt number 7

  Scenario: Change a player's name and shirt number
    When the captain changes "Test Player A" to "Test Player Z" with shirt number 9
    Then the squad of "Engineering Eagles" lists "#9 Test Player Z"

  Scenario: Remove a player from the team
    When the captain removes "Test Player A"
    Then the squad of "Engineering Eagles" has no players

  Scenario: Squad changes are blocked once fixtures have been generated
    Given another team "Business Bulls" is registered
    And the organiser has already generated the fixtures for the squads
    When the captain removes "Test Player A"
    Then the player is rejected with the message "Squads are locked because the fixtures have been generated."
